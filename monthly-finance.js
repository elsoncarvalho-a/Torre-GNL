(() => {
  'use strict';
  const REFRESH_INTERVAL_MS = 60 * 60 * 1000;
  const SOURCE = 'https://paulogrupominasport.github.io/dashboard-PetroRec/';
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 2});
  const currency = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'});
  const months = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  const FINANCE = [
    ['Frete faturado','fatTotal','R$'], ['GNL abatido da receita','combustivelGNL','R$'],
    ['Receita operacional bruta','receitaBruta','R$'], ['PIS/COFINS destacado','impostosReceita','R$'],
    ['Faturamento líquido','receitaLiquida','R$'], ['Custos fixos','custoFixoTotal','R$'],
    ['Custos variáveis','custoVariavelTotal','R$'], ['Custos operacionais totais','custoOperTotal','R$'],
    ['Resultado antes de IR/CSLL','resultadoLiquido','R$'], ['Salários e provisões','custoMotoristas','R$'],
    ['Premiação de motoristas','custoPremiacao','R$'], ['Locação de caminhão','custoCaminhaoLoc','R$'],
    ['Prestação do tanque','custoTanque','R$'], ['Carro de deslocamento','custoCarroLoc','R$'],
    ['Combustível de deslocamento','custoCombDeslocamento','R$'], ['Seguro','custoSeguro','R$'],
    ['Manutenção e reboque','custoManutencao','R$'], ['Rastreamento','custoRastreamento','R$'],
    ['Outras despesas','custoOutros','R$'], ['Administração (rateio)','custoAdministracao','R$'],
    ['Depreciação e amortização','depreciacao','R$'], ['Resultado financeiro (juros)','juros','R$'],
    ['Viagens faturadas','viagensFaturadas','viagens'], ['Volume transportado','volumePetroleo','m³'],
    ['Distância de referência PetroRec','kmRodados','km'], ['Aquisição de GNL — PetroRec','consumoGnlKg','kg'],
    ['Caminhões','qtdCaminhao','veículos'], ['Ciclo médio informado','tempoCiclo','hh:mm']
  ];
  const GNL = [
    ['Distância percorrida','distance','km'], ['Consumo direto GNL — Torre','gnlKg','kg'],
    ['Consumo equivalente GN','nm3','Nm³'], ['Rendimento GNL','performance','km/kg'],
    ['Rendimento energético','energyPerformance','km/Nm³'], ['Custo operacional GNL','costGnl','R$/km'],
    ['Custo operacional Diesel','costDiesel','R$/km'], ['Economia por km','economyPerKm','R$/km'],
    ['Economia operacional','economy','%'], ['Economia na distância','economyRoute','R$'],
    ['Potencial anual','annualPotential','R$/ano'], ['Emissão estimada GNL','emissionsGnl','kg CO₂'],
    ['Quantidade de viagens','qtdViagens','viagens'], ['Quantidade de CT-e','qtdCte','CT-e'],
    ['Valor total CT-e — Torre','valorTotalCte','R$'], ['Status de economia','status','texto']
  ];
  let data = null, view = window.GNLMonthlyView || null, status = '', refreshing = false;
  function monthKey(period) {
    const text = `${period?.label || ''} ${period?.range || ''}`.toLowerCase();
    const year = text.match(/\b(20\d{2})\b/)?.[1];
    const month = months.findIndex(m => text.includes(m));
    if (year && month >= 0) return `${year}-${String(month+1).padStart(2,'0')}`;
    const iso = text.match(/\b(20\d{2})-(\d{2})-\d{2}/);
    return iso ? `${iso[1]}-${iso[2]}` : null;
  }
  function label(key) { if (!key) return 'Período sem competência identificada'; const [y,m] = key.split('-'); return `${months[Number(m)-1]} / ${y}`; }
  function value(item, key) { const v = item?.[key]; return v === undefined || v === null || v === '' ? null : v; }
  function format(v, unit) { if (v === null) return 'Não disponível'; return typeof v === 'number' ? (unit === 'R$' ? currency.format(v) : number.format(v)) : String(v); }
  function selected() { const key = monthKey(view?.period); return {key, finance:data?.periods?.[key] || null, attachment:data?.attachments?.[key] || null}; }
  function syncCycleSelector() {
    const select = $('prMonth'), key = monthKey(view?.period);
    if (!select || !key) return;
    const option = [...select.options].find(item => item.value.includes(`${key}-`));
    if (option && select.value !== option.value) {
      select.value = option.value;
      select.dispatchEvent(new Event('change', {bubbles:true}));
    }
  }
  function render() {
    syncCycleSelector();
    if (!data || !view) return;
    const {key,finance,attachment} = selected();
    $('financeStatus').textContent = status;
    $('financeContext').textContent = `${label(key)} · ${finance ? 'Fechamento financeiro disponível' : 'Sem fechamento financeiro publicado para esta competência'} · ${attachment ? 'Planilha mensal recebida disponível' : 'Sem planilha complementar recebida'}`;
    const cards = [FINANCE[0],FINANCE[4],FINANCE[5],FINANCE[6],FINANCE[8],FINANCE[25]];
    $('financeKpis').innerHTML = cards.map(([name,field,unit]) => `<article class="finance-metric"><span>${esc(name)}</span><strong>${esc(format(value(finance,field),unit))}</strong><small>${esc(unit)} · PetroRec</small></article>`).join('');
    const notes = ['Aquisição de GNL (PetroRec) e consumo direto (Torre) são medidas distintas. O resultado PetroRec é anterior ao IR/CSLL.'];
    if (finance && view.period.valorTotalCte != null) notes.push(`CT-e da Torre: ${currency.format(view.period.valorTotalCte)}; receita bruta PetroRec: ${currency.format(finance.receitaBruta)}. Valores mantidos conforme cada origem.`);
    if (attachment) notes.push('O anexo de outubro preserva valores recebidos, campos pendentes e estimativas. Os totais do mês e a soma das linhas de abastecimento podem divergir por arredondamento.');
    if (!finance) notes.push('O Excel identificará a ausência da referência financeira; campos ausentes ficam vazios, sem serem tratados como zero.');
    $('financeNotes').textContent = notes.join(' ');
    $('financeBody').innerHTML = FINANCE.map(([name,field,unit]) => `<tr><th scope="row">${esc(name)}</th><td>${esc(format(value(finance,field),unit))}</td><td>${esc(unit)}</td><td>Dashboard PetroRec · ${esc(label(key))}</td></tr>`).join('');
    $('monthlyAttachments').innerHTML = attachment ? `<div class="attachment-heading"><h3>Dados complementares da planilha recebida</h3><a href="data/PetroReconcavo_Outubro_2026.xlsx" download>Baixar planilha original de outubro</a></div>` + Object.entries(attachment.sheets).map(([name,rows]) => {
      const headers = rows[4] || [];
      return `<details class="finance-details"><summary>${esc(name)} · ${rows.slice(5).filter(r=>r.some(v=>v!==null)).length} registros</summary><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(name)}"><table><caption>Valores recebidos · ${esc(attachment.filename)} · ${esc(label(key))}</caption><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.slice(5).filter(r=>r.some(v=>v!==null)).map(row=>`<tr>${row.map((v,i)=>`<td>${esc(typeof v==='number'?number.format(v):String(v??'—').replace(/T00:00:00$/,''))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
    }).join('') : '';
    $('exportMonthlyExcel').disabled = !window.XLSX || !key;
  }
  // Only parse JSON data literals. No remote script or workbook text is executed.
  function jsonLiteral(text, start, open) {
    const close = open === '[' ? ']' : '}';
    let depth=0, quoted=false, escaped=false;
    for (let i=start;i<text.length;i++) {
      const c=text[i];
      if (quoted) {if (escaped) escaped=false; else if(c==='\\') escaped=true; else if(c==='"') quoted=false; continue;}
      if(c==='"') {quoted=true;continue;}
      if(c===open) depth++;
      if(c===close) { depth--; if(depth===0) return JSON.parse(text.slice(start,i+1)); }
    }
    throw new Error('Literal JSON incompleto');
  }
  function parseReference(html) {
    const marker = html.indexOf('const GERENCIAL_MESES');
    if(marker<0) throw new Error('Catálogo de fechamentos não localizado');
    const end = html.indexOf('\n};', marker);
    if(end<0) throw new Error('Catálogo de fechamentos incompleto');
    const block=html.slice(marker,end), periods={};
    const pattern=/['"](\d{4}-\d{2})['"]\s*:\s*/g;
    let match;
    while((match=pattern.exec(block))) {
      const start=pattern.lastIndex;
      if(block[start]!=='{') throw new Error('Formato de fechamento não suportado');
      const item=jsonLiteral(block,start,'{');
      if(item.anoMes!==match[1] || ['fatTotal','receitaLiquida','custoFixoTotal','custoVariavelTotal','resultadoLiquido'].some(k=>typeof item[k]!=='number'||!Number.isFinite(item[k]))) throw new Error('Fechamento financeiro inválido');
      if(!item.aberto) periods[match[1]]=item;
    }
    if(!Object.keys(periods).length) throw new Error('Nenhum fechamento financeiro válido');
    const initial=html.match(/const INITIAL_DATA\s*=\s*/);
    if(!initial) throw new Error('Viagens de referência não localizadas');
    const trips=jsonLiteral(html,initial.index+initial[0].length,'[');
    if(!Array.isArray(trips) || trips.some(t=>!/^\d{4}-\d{2}-\d{2}$/.test(t.data)||['freteCNB','cteLiq','gnlViagem','petroleo','gnlAbast'].some(k=>typeof t[k]!=='number'||!Number.isFinite(t[k])))) throw new Error('Viagens de referência inválidas');
    return {periods,trips};
  }
  async function refresh() {
    if(refreshing || !data) return;
    refreshing=true;$('refreshFinance').disabled=true;
    try {
      const response=await fetch(`${SOURCE}?referencia=${Date.now()}`,{cache:'no-store',signal:AbortSignal.timeout(15000)});
      if(!response.ok) throw new Error(`HTTP ${response.status}`);
      const parsed=parseReference(await response.text());
      data={...data,...parsed,capturedAt:new Date().toISOString()};
      status=`Referência consultada em ${new Date(data.capturedAt).toLocaleString('pt-BR')} · ${Object.keys(data.periods).length} fechamentos`;
    } catch(error) {
      status=`Usando cópia de ${new Date(data.capturedAt).toLocaleString('pt-BR')} · consulta online indisponível (${error.message})`;
    } finally {refreshing=false;$('refreshFinance').disabled=false;render();}
  }
  function exportWorkbook() {
    if(!data || !view || !window.XLSX) return;
    const {key,finance,attachment}=selected();
    if(!key) return;
    const X=window.XLSX, wb=X.utils.book_new();
    const sources={finance:SOURCE,gnl:view.source.arquivo,attachment:attachment?.filename || 'Não recebido'};
    const summary=[[],[`Fechamento mensal | ${label(key)}`],['Resumo mensal'],['Competência',key],['Referência financeira',SOURCE],['Referência consultada em',data.capturedAt],['Situação',status],[],['Grupo','Indicador','Valor','Unidade','Fonte']];
    FINANCE.forEach(([name,field,unit])=>summary.push(['PetroRec',name,value(finance,field),unit,SOURCE]));
    GNL.forEach(([name,field,unit])=>summary.push(['Torre GNL',name,value(view.period,field),unit,sources.gnl]));
    summary.push([],['Condição da referência financeira',finance?'Fechamento disponível':'Não disponível para esta competência'],['Condição do anexo mensal',sources.attachment],['Nota','Aquisição PetroRec e consumo direto Torre são medidas distintas. Resultado PetroRec anterior ao IR/CSLL. Os anexos são cópias dos valores recebidos.']);
    function add(name,rows,headerRow=4,formats=null) {
      const typedRows=rows.map(row=>row.map(v=>typeof v==='string' && /^\d{4}-\d{2}-\d{2}(?:T00:00:00)?$/.test(v) ? {t:"n",v:(Date.parse(`${v.slice(0,10)}T00:00:00Z`)-Date.UTC(1899,11,30))/86400000,z:"dd/mm/yyyy"} : v));
      const sheet=X.utils.aoa_to_sheet(typedRows,{cellDates:true});
      const range=X.utils.decode_range(sheet['!ref']||'A1');
      sheet['!cols']=Array.from({length:range.e.c+1},(_,i)=>({wch:i===0?42:i===1?36:i===range.e.c?64:20}));
      for(const cell of Object.values(sheet)) if(cell&&typeof cell==='object'&&cell.t==='n' && !cell.z) cell.z='#,##0.00';
      for(const cell of Object.values(sheet)) if(cell?.t==='d') cell.z='dd/mm/yyyy';
      if(formats) formats.forEach((row,r)=>row.forEach((format,c)=>{const cell=sheet[X.utils.encode_cell({r,c})];if(cell) cell.z=format;}));
      sheet['!rows']=rows.map((_,i)=>({hpt:i===1?24:i===headerRow?28:18}));
      sheet['!autofilter']={ref:X.utils.encode_range({s:{r:headerRow,c:0},e:range.e})};
      sheet['!margins']={left:.3,right:.3,top:.5,bottom:.5,header:.2,footer:.2};
      // Fixed source links remain native Excel hyperlinks.
      for(const cell of Object.values(sheet)) if(cell?.t==='s' && /^https:\/\//.test(cell.v)) cell.l={Target:cell.v};
      X.utils.book_append_sheet(wb,sheet,name.slice(0,31));
    }
    add('Resumo mensal',summary,8);
    add('PetroRec financeiro',[[],['Referência financeira do mês'],['PetroRec financeiro'],['Fonte',SOURCE],['Indicador','Valor','Unidade','Campo na origem'],...FINANCE.map(([name,field,unit])=>[name,value(finance,field),unit,field])]);
    add('GNL selecionado',[[],['Indicadores originais da Torre'],['GNL selecionado'],['Fonte',sources.gnl],['Indicador','Valor','Unidade','Campo na Torre'],...GNL.map(([name,field,unit])=>[name,value(view.period,field),unit,field])]);
    const trips=data.trips.filter(t=>t.data.startsWith(key));
    add('Viagens PetroRec',[[],['Viagens da referência PetroRec'],['Viagens PetroRec'],['Fonte',SOURCE],['Data','Motorista','Cavalo','Reboque','CT-e líquido (R$)','Frete (R$)','Volume (m³)','Aquisição GNL (kg)','Custo GNL (R$)','R$/km exibido'],...trips.map(t=>[t.data,t.motorista,t.cavalo,t.reboque,t.cteLiq,t.freteCNB,t.petroleo,t.gnlAbast,t.gnlViagem,t.valorKm])]);
    if(!trips.length) X.utils.sheet_add_aoa(wb.Sheets['Viagens PetroRec'],[['Sem viagens disponíveis na referência desta competência']],{origin:'A6'});
    if(attachment) Object.entries(attachment.sheets).forEach(([name,rows])=>add(name,rows.map(row=>row.map(v=>v)),4,attachment.numberFormats?.[name]));
    wb.Props={Title:`Torre GNL | ${label(key)}`,Subject:'Extração mensal com referências identificadas',Author:'Grupo Minas Port',Comments:'Valores exportados do painel e das referências recebidas; sem substituir as fórmulas ou fontes originais.'};
    wb.Workbook={CalcPr:{calcMode:'auto',fullCalcOnLoad:true,iterate:false}};
    X.writeFile(wb,`Torre-GNL_${key}.xlsx`,{compression:true});
    $('excelStatus').textContent=`Excel de ${label(key)} gerado com ${wb.SheetNames.length} abas. ${finance?'Referência financeira incluída.':'Referência financeira indisponível e identificada no arquivo.'}`;
  }
  if ($('prMonth')) new MutationObserver(syncCycleSelector).observe($('prMonth'), {childList:true});
  window.addEventListener('gnl:period-rendered',event=>{view=event.detail;render();});
  $('exportMonthlyExcel').addEventListener('click',()=>{try{exportWorkbook();}catch(e){$('excelStatus').textContent=`Não foi possível gerar o Excel: ${e.message}`;}});
  $('refreshFinance').addEventListener('click',refresh);
  fetch('data/petrorec-reference.json').then(response=>{if(!response.ok)throw new Error('Cópia local indisponível');return response.json();}).then(snapshot=>{
    data=snapshot;setInterval(refresh, REFRESH_INTERVAL_MS);status=`Cópia de referência de ${new Date(data.capturedAt).toLocaleString('pt-BR')}`;render();refresh();
  }).catch(error=>{$('financeStatus').textContent=error.message;$('financeContext').textContent='A referência mensal não pôde ser carregada. Os indicadores originais da Torre continuam disponíveis.';});
})();
