
(()=>{
 const data={"slug": "how-to-become-an-executive", "kind": "executive"};
 const key='andy-career-progress-'+data.slug;
 let checked={};try{checked=JSON.parse(localStorage.getItem(key)||'{}');if(!checked||typeof checked!=='object')checked={}}catch{checked={}}
 const checks=[...document.querySelectorAll('.task-check')],search=document.querySelector('#search'),filter=document.querySelector('#phase-filter'),cards=[...document.querySelectorAll('.task-card')];
 function update(){let n=0;for(const c of checks){c.checked=!!checked[c.dataset.id];c.closest('.task-card').classList.toggle('done',c.checked);if(c.checked)n++}document.querySelector('#progress').textContent=`已完成 ${n} / ${checks.length} 项`};
 function save(){try{localStorage.setItem(key,JSON.stringify(checked))}catch(e){alert((document.documentElement.lang==='en'?"Progress could not be saved. Export a backup before leaving.":'浏览器无法保存进度，请使用导出功能。'))}};
 checks.forEach(c=>c.addEventListener('change',()=>{checked[c.dataset.id]=c.checked;save();update()}));
 function applyFilter(){let visible=0;for(const c of cards){let match=(filter.value==='all'||c.dataset.phase===filter.value)&&c.textContent.toLowerCase().includes(search.value.trim().toLowerCase());c.hidden=!match;if(match)visible++}document.querySelector('#no-result').style.display=visible?'none':'block';document.querySelector('#shown').textContent=`当前显示 ${visible} 项`;document.querySelectorAll('.chap-nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.toggle('active',b.dataset.phase===filter.value))));}
 search.addEventListener('input',applyFilter);filter.addEventListener('change',applyFilter);document.querySelectorAll('.chap-nav button').forEach(b=>b.addEventListener('click',()=>{filter.value=b.dataset.phase;applyFilter();document.querySelector('#tasks').scrollIntoView({behavior:'auto'})}));
 document.querySelector('#export').addEventListener('click',()=>{let payload={project:data.slug,exported_at:new Date().toISOString(),checked};let blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});let url=URL.createObjectURL(blob);let a=document.createElement('a');a.href=url;a.download=data.slug+'-progress.json';a.click();URL.revokeObjectURL(url)});
 document.querySelector('#import').addEventListener('click',()=>document.querySelector('#upload').click());document.querySelector('#upload').addEventListener('change',async e=>{let file=e.target.files[0];if(!file)return;try{if(file.size>1e6)throw Error((document.documentElement.lang==='en'?"File exceeds 1 MB.":'文件过大'));let input=JSON.parse(await file.text());if(input.project!==data.slug||typeof input.checked!=='object'||!input.checked)throw Error((document.documentElement.lang==='en'?"Select a backup for this guide.":'项目不匹配'));const known=new Set(checks.map(c=>c.dataset.id));checked={};for(const [k,v] of Object.entries(input.checked)){if(known.has(k)&&typeof v==='boolean')checked[k]=v}save();update();alert((document.documentElement.lang==='en'?"Progress imported.":'进度已导入'))}catch(err){alert(document.documentElement.lang==='en'?'Import failed. '+(err instanceof SyntaxError?'Select a valid JSON backup.':err.message):'导入失败：'+err.message)}e.target.value=''});
 document.querySelector('#print').addEventListener('click',()=>window.print());
 const calc=document.querySelector('#calc');
  let labels=['业务结果','影响力','人员培养','预算意识','业务决策','管理层表达'];
  calc.innerHTML='<h2>能力证据自评 · 非晋升概率预测</h2><p class="note">每项0=没有证据，1=参与，2=独立完成，3=带队完成，4=跨周期重复验证。请用实际项目证据支撑分数。</p><div class="tool-grid">'+labels.map((x,i)=>`<label>${x}<select class="score"><option value="0">0 无证据</option><option value="1">1 参与</option><option value="2">2 独立完成</option><option value="3">3 带队完成</option><option value="4">4 重复验证</option></select></label>`).join('')+'</div><p class="output" id="calc-result" role="status"></p>';
  function show(){let a=[...calc.querySelectorAll('select')].map(s=>+s.value);let low=a.map((v,i)=>({v,label:labels[i]})).sort((a,b)=>a.v-b.v).slice(0,2);calc.querySelector('#calc-result').textContent=`证据累计 ${a.reduce((x,y)=>x+y,0)} / 24；当前证据最少：${low.map(x=>x.label).join('、')}。这是自评与练习排序，不代表晋升资格，也不能跨公司比较。`}
  calc.querySelectorAll('select').forEach(s=>s.addEventListener('change',show));show();
 update();applyFilter();
})();


/* Navigation, local language preference and public links. Personal inputs never enter a link. */
(() => {
  const init = () => {
    const by = id => document.getElementById(id);
    const all = sel => Array.from(document.querySelectorAll(sel));
    const root = document.documentElement;
    const prefs = 'freekit.career.language';
    const params = new URLSearchParams(location.search);
    let preferred = params.get('lang');
    if (!['en','zh','zh-CN'].includes(preferred)) {
      try { preferred = localStorage.getItem(prefs); } catch {}
    }
    let english = preferred === 'en' || (!preferred && !/^zh/i.test(navigator.language || 'zh'));
    const t = (zh,en) => english ? en : zh;
    const locale = by('locale');
    const canonical = document.querySelector('link[rel="canonical"]').href;
    const title = document.title;
    const summary = document.querySelector('meta[name=description]');
    const abstract = summary.content;
    const menu = by('quick-menu'), toggle = by('show-menu');
    const close = () => { toggle.setAttribute('aria-expanded','false'); menu.hidden=true; };
    toggle.onclick = () => {
      if (!menu.hidden) return close();
      menu.hidden=false;
      toggle.setAttribute('aria-expanded','true');
    };
    document.addEventListener('click', e => { if (!toggle.contains(e.target)) close(); });
    document.addEventListener('keydown', e => {
      if (e.key==='Escape' && !menu.hidden) { close(); toggle.focus(); }
    });
    by('mast').addEventListener('focusout', e => { if (!by('mast').contains(e.relatedTarget)) close(); });
    const back = by('return-link');
    const setBack = () => { back.hidden = scrollY < window.innerHeight; };
    setBack();
    addEventListener('scroll', setBack, {passive:true});
    const handle=by('copy-handle'), copyLabel=handle.querySelector('[data-en]');
    const notice=by('copied');
    let timer;
    function clearCopyFeedback(){
      clearTimeout(timer);
      if(copyLabel.hasAttribute('data-zh')) copyLabel.textContent=t(copyLabel.dataset.zh,copyLabel.dataset.en);
      notice.textContent='';
    }
    const copy = async (value, message, button) => {
      if(button.hasAttribute('aria-busy')) return;
      clearCopyFeedback();
      button.setAttribute('aria-busy','true');
      const waiting=setTimeout(()=>{ notice.textContent=t('正在复制…','Copying…'); },200);
      try {
        await navigator.clipboard.writeText(value);
        notice.textContent=message();
        if(button===handle) copyLabel.textContent=t('已复制 AIPMAndy','Copied AIPMAndy');
      } catch {
        notice.textContent='';
        if(button===handle) copyLabel.textContent=t('手动复制 AIPMAndy','Select AIPMAndy');
        by('manual-text').value=value;
        by('manual').showModal();
        by('manual-text').focus();
        by('manual-text').select();
      } finally {
        clearTimeout(waiting);
        button.removeAttribute('aria-busy');
        clearTimeout(timer);
        timer=setTimeout(clearCopyFeedback,2600);
      }
    };
    by('manual-close').onclick = () => by('manual').close();
    handle.onclick=()=>copy('AIPMAndy',()=>t('已复制微信号 AIPMAndy','Copied WeChat ID AIPMAndy'),handle);
    const choices = all('#lead [data-choice]');
    const pick = params.get('topic');
    let active = choices.findIndex(b=>b.dataset.choice===pick);
    if (active<0) active=Math.max(0,choices.findIndex(b=>b.getAttribute('aria-pressed')==='true'));
    by('public-link').onclick = () => {
      const url = new URL(canonical);
      if (choices.length) url.searchParams.set('topic',choices[active].dataset.choice);
      url.searchParams.set('lang',t('zh','en'));
      copy(url.href, ()=>t('已复制公开链接，不含个人记录','Public link copied. Your records stay private.'),by('public-link'));
    };
    let refreshPractice;
    // Drafts are never persisted. Only the public exercise and language may enter a link.
    function mountPractice(config) {
      const box=by('practice-note'), fields=[by('note-left'),by('note-right')];
      const labels=fields.map(el=>by(el.id+'-label'));
      const drafts=new Map(), question=by('note-question'), when=by('note-window');
      const money=[];
      const topic=()=>choices.length?choices[active].dataset.choice:Object.keys(config.cases)[0];
      const referred=params.get('from')==='exercise';
      const invalidTopic=pick!==null && !choices.some(item=>item.dataset.choice===pick);
      const eventName='freekit:practice';
      const source=referred&&!invalidTopic?'exercise':document.referrer?'referral':'direct';
      function signal(action) {
        window.dispatchEvent(new CustomEvent(eventName,{detail:{guide:config.site,action,source}}));
      }
      let current='',ready=false,numberError=null;
      const complete=new Set();
      const result=by('note-preview'), feedback=by('practice-feedback'), response=by('note-response');
      const output=(a,b)=>{
        return labels[0].textContent+'\n'+a+'\n\n'+labels[1].textContent+'\n'+b;
      };
      function draw(){
        const values=fields.map((el,j)=>el.value.trim()||'〔'+labels[j].textContent+'〕');
        result.textContent=output(...values);
        result.lang=root.lang;
        ready=!numberError&&fields.every(el=>el.value.trim());
        by('note-state').textContent=ready?t('已填好','Ready'):t('预览','Preview');
        if(ready&&box.open&&!complete.has(current)){
          complete.add(current);signal('draft_ready');
        }
      }
      function sync(){
        const next=topic(), recipe=config.cases[next];
        if(current!==next){
          if(current)drafts.set(current,fields.map(el=>el.value));
          current=next;
          fields.forEach((el,j)=>{el.value=drafts.get(next)?.[j]||'';el.removeAttribute('aria-invalid');});
        }
        by('practice-label').textContent=t(config.mode==='compare'?'整理'+recipe[0][0]:'写一份'+recipe[0][0],recipe[0][1]+' · Draft your own');
        by('practice-hint').textContent=t(...config.purpose);
        by('note-title').textContent=t(...recipe[0]);
        labels.forEach((el,j)=>el.textContent=t(...recipe[j+1]));
        by('note-consult-title').textContent=t('需要反馈？了解','Explore ')+t(...config.service[0]);
        by('note-scope').textContent=t(...config.service[1]);
        feedback.textContent=response.textContent='';
        if(referred){
          const welcome=by('practice-arrival');
          welcome.hidden=false;
          welcome.textContent=invalidTopic?t('原主题已变更，已打开默认练习。可在上方重新选择。','That topic has changed. This is the default exercise. You can choose another one above.'):t('你收到的是空白练习。填入自己的内容，即可复制或下载。','You’ve opened a blank exercise. Add your own details to copy or save a draft.');
        }
        draw();
      }

      const service=by('note-service');
      service.href='https://metaver.vip/services#'+config.target;
      service.addEventListener('click',()=>signal('service_open'));
      box.addEventListener('toggle',()=>{if(box.open)signal('exercise_open');});
      fields.concat(money).forEach(el=>el.addEventListener('input',()=>{
        if(fields.includes(el)&&el.value.trim())el.removeAttribute('aria-invalid');
        feedback.textContent='';
        draw();
      }));
      function validate(){
        draw();
        fields.forEach(el=>el.setAttribute('aria-invalid',String(!el.value.trim())));
        const missing=fields.find(el=>!el.value.trim());
        if(!ready){
          feedback.textContent=numberError?result.textContent:t('请补齐两项内容后再带走成稿。','Fill in both fields before copying or saving.');
          (numberError||missing).focus();
        }
        return ready;
      }
      async function take(id,value,message,action,area=feedback){
        const button=by(id);
        if(button.hasAttribute('aria-busy'))return;
        area.textContent=t('正在复制…','Copying…');
        await copy(value,()=>message,button);
        if(by('manual').open){
          area.textContent=t('自动复制未获允许，请在弹窗中手动复制。','Clipboard unavailable. Select and copy the text manually.');
        }else{
          area.textContent=message;signal(action);
        }
      }
      by('note-copy').onclick=()=>{if(validate())take('note-copy',result.textContent,t('成稿已复制，可粘贴后再编辑。','Draft copied. You can edit it after pasting.'),'draft_copied');};
      by('note-save').onclick=()=>{
        if(!validate())return;
        try{
          const a=document.createElement('a');
          a.href=URL.createObjectURL(new Blob([result.textContent+'\n'],{type:'text/plain;charset=utf-8'}));
          a.download=config.site+'-'+current+'.txt';
          document.body.append(a);a.click();a.remove();
          setTimeout(()=>URL.revokeObjectURL(a.href),30000);
          feedback.textContent=t('已请求下载。若未保存，请复制成稿。','Download requested. You can copy the draft if it doesn’t save.');
          signal('download_requested');
        }catch{feedback.textContent=t('此处无法下载，请复制成稿。','Download unavailable. Copy the draft instead.');}
      };
      by('note-share').onclick=()=>{
        const url=new URL(canonical);
        if(choices.length)url.searchParams.set('topic',current);
        url.searchParams.set('lang',t('zh','en'));
        url.searchParams.set('from','exercise');url.hash='practice-note';
        take('note-share',url.href,t('已复制空白练习链接，不含填写内容。','Blank exercise link copied. Your entries stay private.'),'blank_link_copied');
      };
      by('note-consult').addEventListener('toggle',e=>{if(e.target.open)signal('coaching_details');});
      by('note-id').onclick=()=>take('note-id','AIPMAndy',t('已复制微信号 AIPMAndy。','Copied WeChat ID AIPMAndy.'),'wechat_copied',response);
      [question,when].forEach(el=>el.addEventListener('input',()=>{el.removeAttribute('aria-invalid');response.textContent='';}));
      by('note-pitch').onclick=()=>{
        const empty=[question,when].find(el=>!el.value.trim());
        if(empty){
          response.textContent=empty===question?t('请写下想请教的具体问题。','Please add your question.'):t('请选择期望时间。','Choose a timeframe.');
          empty.setAttribute('aria-invalid','true');empty.focus();return;
        }
        const pitch=t('Andy 你好，我想了解','Hi Andy, I’m interested in ')+t(...config.service[0])+t('。','. ')+
          '\n'+question.value.trim()+'\n'+t('期望时间为','Preferred timing is ')+when.selectedOptions[0].textContent+
          '\n'+t('请介绍服务方式、费用和可约时间。','Could you share the format, fee and availability?');
        take('note-pitch',pitch,t('已复制，尚未发送。可自行粘贴到微信。','Copied, not sent. Paste into WeChat if you wish.'),'inquiry_copied',response);
      };
      if(location.hash==='#practice-note')box.open=true;
      return sync;
    }

    function choose(n) {
      active=(n + choices.length) % choices.length;
      choices.forEach((b,i) => b.setAttribute('aria-pressed', String(i===active)));
      all('#lead [data-panel]').forEach((p,i) => {p.hidden=i!==active;});
      update();
      refreshPractice?.();
    }
    choices.forEach((b,i) => b.addEventListener('click', () => choose(i)));
    const change = node => node.dispatchEvent(new Event('change',{bubbles:true}));
    const resetSearch = node => { node.value=''; node.dispatchEvent(new Event('input',{bubbles:true})); };
    by('clear-query').onclick=()=>{const field=by('search');resetSearch(field);field.focus();};

    function update() {
      by('pin').style.transform='translate('+(47*active)+'px,'+(-34*active)+'px)';
      all('#lead .column').reverse().forEach((c,i)=>c.classList.toggle('is-on',i===active));
    }
    by('apply-stage').onclick=()=>{
      by('search').value='';
      by('phase-filter').value=choices[active].dataset.chapter;
      change(by('phase-filter'));
    };


    // Localize the original tools while preserving form values, native listeners and saved data.
    const strings = {
    "求职、职业发展或 AI 应用遇到具体问题，可自愿咨询 Andy：微信": "For help with your job search, career or AI projects, contact Andy on WeChat",
    "Andy 官网 ↗": "Andy’s site ↗",
    "。免费内容完整可用，咨询不承诺晋升或录用结果。勿在公开Issue发布个人工资、合同或公司机密。": ". The guide is free. Coaching cannot guarantee promotion or a job offer. Keep salary, contract and company details out of public issues.",
    "全部": "All",
    "全部章节": "All chapters",
    "复制微信号": "Copy WeChat ID",
    "微信": "WeChat",
    "微信 AIPMAndy": "WeChat AIPMAndy",
    "微信 AIPMAndy · 复制": "WeChat AIPMAndy · Copy",
    "个人官网": "Personal site",
    "公司官网": "Company site",
    "星觉科技官网": "Company site",
    "个人网站": "Personal site",
    "作者官网": "About Andy",
    "个人网站 ↗": "Personal site ↗",
    "GitHub 项目 ↗": "GitHub ↗",
    "咨询与陪跑 ↗": "Coaching ↗",
    "AI酋长Andy": "Andy",
    "导出进度": "Export",
    "导入进度": "Import",
    "打印": "Print",
    "完成凭证": "Evidence",
    "完成凭证：": "Evidence",
    "具体怎么做": "Action",
    "卡住怎么办": "If you get stuck",
    "受阻怎么办": "If you get stuck",
    "阅读本章完整攻略 ↗": "Read this chapter in Chinese ↗",
    "搜索任务": "Search tasks",
    "搜索任务、行动或困难": "Search tasks",
    "筛选章节": "Filter by chapter",
    "章节筛选": "Filter by chapter",
    "行动卡": "Task cards",
    "辅助决策工具": "Decision tools",
    "没有符合条件的任务，换个关键词试试。": "No matching tasks. Try another keyword.",
    "重置筛选": "Clear filters",
    "电影": "Films",
    "书籍": "Books",
    "电视剧": "Series",
    "纪录片": "Documentaries",
    "关闭详情": "Close details",
    "♡ 加入收藏": "♡ Save",
    "♥ 已收藏": "♥ Saved",
    "♥ 取消收藏": "♥ Unsave",
    "○ 标记已完成": "○ Mark done",
    "✓ 取消完成": "✓ Undo",
    "✓ 已完成": "✓ Done",
    "全部作品": "All titles",
    "联系 Andy": "Contact Andy",
    "完整攻略": "Full guide",
    "打开模板 ↗": "Open template ↗",
    "入门": "Beginner",
    "进阶": "Intermediate",
    "挑战": "Advanced",
    "管理": "Management",
    "面试": "Interviews",
    "跳槽": "Switch jobs",
    "谈薪": "Negotiation",
    "晋升": "Promotion",
    "保证发薪月数": "Guaranteed pay periods",
    "复制话术": "Copy script",
    "关闭": "Close",
    "深色模式": "Dark mode",
    "浅色模式": "Light mode",
    "最后整理：2026-10-12。薪酬和职位的法律、商业与个案限制须自行核对。": "Updated 12 October 2026. Check the terms and rules for your own situation.",
    "知道自己应该卖什么": "Choose a service",
    "知道第一单怎么成交": "Win a first order",
    "知道什么时候该停下来": "Know when to pause",
    "明确卖什么": "Define your service",
    "准备成交材料": "Prepare your pitch",
    "接触真实客户": "Speak to potential clients",
    "报价、交付或复盘": "Quote, deliver or review",
    "每天具体做什么": "Daily steps",
    "已经有技能，但不知道怎样卖到海外": "Have a skill you want to offer overseas?",
    "个人网站与微信": "Website and WeChat",
    "当前条件下没有任务，可重置筛选查看全部任务。": "No matches. Clear filters to see all tasks.",
    "下载原始异常记录": "Download original records",
    "确认替换旧记录": "Confirm replacement",
    "手动标记岗位当前阶段，系统保存你曾达到的最高阶段，粗略展示各环节推进情况。": "Update each application by hand. The tracker remembers the furthest stage you reached.",
    "以你手动标记的「曾到达最高阶段」统计；它假定流程逐级推进，跳步会高估中间阶段，不能算真实转化率。": "Counts assume you went through each earlier stage. Skipping steps can overstate intermediate totals.",
    "第1周期初可动用现金（元）": "Cash at the start of week 1 (CNY)",
    "导出我填的13周CSV ↓": "Export my 13 weeks (CSV) ↓",
    "📅 13周真实现金流表": "13-week cash flow",
    "成果证据台账": "Evidence log",
    "升职加薪一页纸": "One-page promotion case",
    "面试案例卡": "Interview story cards",
    "Offer 对比决策表": "Offer comparison",
    "轻量开始": "A quick start",
    "长期积累": "Long-term practice",
    "微信 AIPMAndy ↗": "WeChat AIPMAndy ↗",
    "20条岗位定价表": "Compare 20 roles",
    "STAR成果故事": "STAR examples",
    "晋升沟通话术": "Promotion script",
    "谈薪话术": "Salary script",
    "Offer核对清单": "Offer checklist",
    "5行结果周报": "Five-line weekly update",
    "能力证据自评 · 非晋升概率预测": "Rate your evidence for each skill",
    "每项0=没有证据，1=参与，2=独立完成，3=带队完成，4=跨周期重复验证。请用实际项目证据支撑分数。": "Use real project work. Rate each skill from 0 for no evidence to 4 for repeatable results across cycles.",
    "业务结果": "Business outcomes",
    "影响力": "Influence",
    "人员培养": "Developing people",
    "预算意识": "Budgeting",
    "业务决策": "Business decisions",
    "管理层表达": "Executive communication",
    "0 无证据": "0 None yet",
    "1 参与": "1 Contributed",
    "2 独立完成": "2 Delivered alone",
    "3 带队完成": "3 Led a team",
    "4 重复验证": "4 Repeated",
    "三分钟判断你适合哪条路线": "Choose your path",
    "00 三分钟判断你适合哪条路线": "00 Choose your path",
    "00 · 三分钟判断你适合哪条路线": "00 · Choose your path",
    "看懂晋升阶梯与岗位标准": "Read the career ladder",
    "01 看懂晋升阶梯与岗位标准": "01 Read the career ladder",
    "01 · 看懂晋升阶梯与岗位标准": "01 · Read the career ladder",
    "建立能被看见的业务结果": "Document results",
    "02 建立能被看见的业务结果": "02 Document results",
    "02 · 建立能被看见的业务结果": "02 · Document results",
    "拿到跨团队推动能力": "Influence across teams",
    "03 拿到跨团队推动能力": "03 Influence across teams",
    "03 · 拿到跨团队推动能力": "03 · Influence across teams",
    "学会带人和搭建团队": "Develop your team",
    "04 学会带人和搭建团队": "04 Develop your team",
    "04 · 学会带人和搭建团队": "04 · Develop your team",
    "理解预算、成本与业务模型": "Budgets and unit economics",
    "05 理解预算、成本与业务模型": "05 Budgets and unit economics",
    "05 · 理解预算、成本与业务模型": "05 · Budgets and unit economics",
    "练习高管汇报与决策表达": "Executive briefings",
    "06 练习高管汇报与决策表达": "06 Executive briefings",
    "06 · 练习高管汇报与决策表达": "06 · Executive briefings",
    "内部晋升：打有证据的申请": "Internal promotion",
    "07 内部晋升：打有证据的申请": "07 Internal promotion",
    "07 · 内部晋升：打有证据的申请": "07 · Internal promotion",
    "外部竞聘：证明你带得动更大业务": "External opportunities",
    "08 外部竞聘：证明你带得动更大业务": "08 External opportunities",
    "08 · 外部竞聘：证明你带得动更大业务": "08 · External opportunities",
    "90天验证计划与长线维护": "The first 90 days",
    "09 90天验证计划与长线维护": "09 The first 90 days",
    "09 · 90天验证计划与长线维护": "09 · The first 90 days",
    "定义目标岗位": "Define the target role",
    "分清专业路线与管理路线": "Choose an expert or management path",
    "建立能力基线": "Assess your current skills",
    "确认岗位权限边界": "Clarify your authority",
    "排除不值得的晋升": "Rule out poor-fit promotions",
    "绘制本公司的岗位阶梯": "Map the company ladder",
    "收集三份目标JD": "Collect three job descriptions",
    "访谈两位管理者": "Interview two managers",
    "形成能力差距前五项": "List your top five gaps",
    "选择晋升路径": "Choose a promotion path",
    "建立项目业绩台账": "Start a project results log",
    "补齐业务指标口径": "Define business metrics",
    "做一次问题复盘": "Review a problem",
    "争取一个业务责任闭环": "Own one business outcome",
    "组织季度成果汇报": "Present quarterly results",
    "画关键干系人地图": "Map key stakeholders",
    "建立一页共识文档": "Agree on a one-page brief",
    "主持一次跨部门评审": "Lead a cross-team review",
    "拆解一项资源冲突": "Resolve a resource conflict",
    "积累被动认可证据": "Collect unsolicited feedback",
    "试行一对一沟通": "Run a one-to-one",
    "做任务授权矩阵": "Map delegated tasks",
    "练习建设性反馈": "Practise constructive feedback",
    "设计新人带教计划": "Design an onboarding plan",
    "识别管理伦理风险": "Spot management ethics risks",
    "看懂你的业务价值链": "Trace your value chain",
    "设计简单单位经济模型": "Model unit economics",
    "提交资源申请": "Request resources",
    "设计风险护栏": "Set risk limits",
    "做一次停项判断": "Decide whether to stop a project",
    "写一页管理层简报": "Write an executive brief",
    "准备三分钟项目汇报": "Give a three-minute update",
    "练习回答尖锐追问": "Answer tough follow-ups",
    "练习战略拆解": "Break strategy into actions",
    "整理对外影响力样本": "Document external impact",
    "问清晋升规则和窗口": "Check promotion rules and timing",
    "做晋升证据矩阵": "Map evidence to criteria",
    "召开一次晋升校准沟通": "Hold a calibration meeting",
    "准备述职材料": "Prepare a review deck",
    "设置晋升失败后的路线": "Plan for a delayed promotion",
    "筛选目标公司的真实层级": "Check the real level of a role",
    "制作管理层履历": "Build an executive résumé",
    "准备三个决策案例": "Prepare three decision stories",
    "对管理层面试反向提问": "Ask interviewers about leadership",
    "比较内部与外部机会": "Compare internal and external moves",
    "第1–7天：确定下一站": "Days 1–7 · Pick a target",
    "第8–30天：建立证据": "Days 8–30 · Build evidence",
    "第31–60天：扩大影响范围": "Days 31–60 · Widen your impact",
    "第61–90天：申请校准": "Days 61–90 · Ask for a review",
    "每季度复核一次": "Review quarterly",
    "在三个公开职位描述中找出“管理人数、业务收入/成本、预算权限、汇报对象、跨团队决策”五类信息；写出一个你想争取的具体岗位。": "Review three public job descriptions. Find team size, business targets, budget, reporting line and cross-team decisions.",
    "一张目标岗位卡：岗位名称、行业、城市、五项权责。": "A role profile with title, sector, location and five responsibilities.",
    "搜不到高管岗位时，先找经理/总监岗位，向上一级反推职责。": "Start with a manager or director role and work up one level.",
    "写下你近两年最有能量的工作：专业深耕、项目负责或人员管理；问两位了解你的人，自己最擅长哪一类。": "Look back over two years. Did you most enjoy deep specialist work, owning a project or leading people?",
    "一份“专家/项目负责人/人员管理者”三选一分析。": "Your preference across these three paths.",
    "不确定就先试带一个项目，不急着换管理头衔。": "Try leading a project before changing roles.",
    "根据业务结果、人才培养、跨部门影响、预算管理、组织决策六个维度各打0~4分，每分附可核验例证。": "Rate your evidence for six management skills. Use a real example for each.",
    "能力差距雷达表和六条证据。": "A gap analysis and six examples.",
    "没有例证就记0，先找工作场景实践。": "Score zero without evidence and find a chance to practise.",
    "把你目前的决定权分成“我直接定、我建议后别人定、完全无权”三栏，记录典型事项。": "Sort current decisions into those you own, those you recommend and those you must escalate.",
    "一份授权边界清单。": "An authority checklist.",
    "向主管核对职责而非擅自扩大权限。": "Verify scope with your manager before taking on more.",
    "为升职可能增加的工作时间、地点变动、压力、团队责任和收入波动设置个人底线。": "Consider how a promotion could change your hours, location, workload and responsibility for others.",
    "晋升红线表：最多三项不可接受条件。": "Up to three deal-breakers.",
    "若岗位触碰红线，保留专业晋升或外部机会。": "Keep a specialist track or external option open.",
    "询问公开的职级制度，画出当前→上一级→目标层级的职责差异，标注每一层的评价人。": "Map the responsibilities of your current level, the next level and your target using available company policy.",
    "一张只使用公开或获授权信息的职级图。": "A career ladder based on public or authorised information.",
    "无职级制度时用公开岗位JD对照，不获取内部保密资料。": "Compare public job descriptions if there is no formal ladder.",
    "从公开招聘页选三份目标岗位，逐条标记必须项、加分项、可培养项。": "Mark required skills, preferred skills and responsibilities in three public vacancies.",
    "能力要求对照表至少10行。": "At least ten rows of comparable requirements.",
    "用同行岗位补充，不把单家公司要求当行业标准。": "Add peer companies to avoid overgeneralising from one employer.",
    "预约每人20分钟，问“岗位最难的决策、晋升看什么证据、常见失败原因”各一个问题。": "Ask two managers for 20 minutes each. Discuss hard decisions and promotion criteria.",
    "两份经对方允许记录的匿名访谈摘要。": "Two anonymised sets of notes recorded with permission.",
    "无人愿意访谈则参加公开分享并标注为公开信息。": "Use public talks and identify the source.",
    "用目标JD评分×差距大小×改善可控性排序，选择90天能补的前三项。": "Rank gaps by job relevance, size and how much you can change in 90 days.",
    "三项优先补齐能力，配具体行为目标。": "Three priorities with observable behaviours.",
    "过度依赖证书时改成可展示的实际业务产出。": "Replace a credential goal with demonstrable work.",
    "比较内部晋升、内部转岗、外部竞聘三条路径的机会、周期、证明材料和风险。": "Compare openings, costs and risks for promotion, internal transfer and an external application.",
    "一张三路径比较表与首选备选。": "A three-way comparison with first and second choices.",
    "组织无晋升窗口时，不长期押注单一路径。": "If promotion is unlikely, explore another route.",
    "回顾12个月，按时间、目标、自己角色、关键动作、结果、证据出处记录五个项目。": "Look back 12 months. Record dates, goals, your part, actions, outcomes and evidence.",
    "至少5张项目证据卡，不含商业秘密。": "At least five examples free of confidential information.",
    "缺最终收入指标就先写周期、缺陷率、返工、满意度等代理指标并说明局限。": "Use measures such as cycle time or defect rates if revenue is unavailable.",
    "为项目选一个主指标、两个护栏指标，注明计算公式、数据区间、共同贡献者和不能归因的因素。": "Choose one main metric and two guardrails. Record the formula, source and measurement period.",
    "一份指标定义表，能让同事复算。": "Definitions that a colleague could use to reproduce the figures.",
    "无法访问数据时只用获授权的汇总指标，不能编数字。": "Use only authorised aggregate data.",
    "挑一个延期或失败项目，按事实、根因假设、纠偏动作、效果验证写复盘，别把猜测写成因果。": "Review a failed or delayed project. Separate facts, possible causes and corrective actions.",
    "一页有时间线的复盘报告。": "One page with a timeline.",
    "对根因没证据就标假设，并计划下次验证。": "Label unproven causes as hypotheses and propose a test.",
    "与主管协商负责一项明确目标的跨周期工作，从目标到资源和结果都能解释。": "Agree with your manager on an outcome to own from planning through review.",
    "经主管确认的目标、里程碑、复盘时间。": "An agreed target, milestones and review date.",
    "无法拿到完整业务时，先承接一个能独立交付的子模块。": "Start with a measurable part of a larger project.",
    "整理“目标→动作→业务变化→归因限制→下一步请求”五段式材料，先向主管请教。": "Connect the goal and your actions to the observed change. Explain what you can attribute and what you need next.",
    "五页以内的真实成果汇报稿。": "A factual update in five slides or fewer.",
    "如果结果一般，强调问题判断与修复，不做业绩包装。": "If results were modest, explain the problem and the fix.",
    "围绕一个业务目标找出使用者、决策人、资源方、风险控制方，记录对方关注点与同意标准。": "Map users, decision makers, resource owners and risk owners for one business goal.",
    "至少8人的干系人表，避免写敏感个人信息。": "At least eight people, with no sensitive personal notes.",
    "不知道利益诉求时预约访谈，不根据性格标签猜测。": "Ask what matters to them instead of guessing.",
    "写清问题、选项A/B、成本、边界、责任人和需要谁拍板，提前给相关人反馈。": "Describe the problem, two options, cost, constraints, owner and decision needed.",
    "有日期版本号的一页决策文档。": "A dated, versioned one-page decision brief.",
    "分歧过大先缩小范围，明确哪些问题尚无证据。": "Narrow the scope and identify what remains unresolved.",
    "会前收集分歧；会议上按事实、取舍、行动项走；会后24小时内记录责任人与截止日。": "Collect disagreements before a cross-team meeting. Discuss facts and trade-offs, then assign actions.",
    "会议纪要及被相关人确认的行动项。": "Minutes and agreed actions.",
    "无法拍板就列升级条件和决策人，不自行冒充授权。": "Identify when to escalate and who can decide.",
    "记录资源不足导致的交付风险，量化优先级、替代方案和对其他团队的影响。": "Estimate delivery risk, alternatives and priorities when resources are tight.",
    "可讨论的资源取舍方案，不指责个人。": "A set of trade-offs the team can discuss.",
    "没有数字就用影响等级并说明判断依据。": "Use impact levels with the reasoning behind each rating.",
    "在项目结束时邀请相关协作者就具体行为给反馈，保留其愿意公开的部分。": "Ask collaborators for feedback on specific actions when a project ends.",
    "3条具体反馈，包含场景和行为。": "Three comments describing the situation and behaviour.",
    "不强求好评，负面反馈也记入成长计划。": "Include criticism in your development plan.",
    "经允许和授权与合作同事开展定期1:1，围绕目标、障碍、资源、成长四问。": "With permission, hold regular one-to-ones about objectives, obstacles and support.",
    "匿名会议框架及解决的问题记录。": "An anonymised agenda and a record of resolved issues.",
    "没有管理权限时不越级做绩效评价。": "Stay within your role when discussing performance.",
    "把五项任务按“必须自己做/可以辅导/可以授权”分层，明确质量标准和复核节点。": "Classify five tasks as yours to do, coach or delegate. Identify who decides and who needs an update.",
    "一份RACI或DACI矩阵。": "A RACI or DACI table.",
    "如果成员无时间，先与实际主管协商资源。": "Check capacity with the person’s manager first.",
    "采用“具体情境→可观察行为→影响→共同确认下一步”的方式进行一次反馈。": "Describe a situation, an observable behaviour and its impact. Agree on what to try next.",
    "反馈前后双方认同的下一步记录。": "A next step both parties accept.",
    "情绪激烈时先延后，不做人格评判。": "Pause if emotions rise. Keep the focus on behaviour.",
    "按第1周、第1月、第3月定义任务、导师、验收结果与反馈窗口。": "Set assignments, mentors and acceptance criteria for the first week, month and quarter.",
    "一份新人90天带教模板。": "A 90-day onboarding template.",
    "团队暂时不招人就先用于知识交接。": "Use it for knowledge transfer if nobody is joining.",
    "检查是否存在抢功、歧视、越权访问、泄露薪资等问题，并设升级渠道。": "Review how you handle credit, bias, restricted access and confidential compensation data.",
    "一份管理风险自检清单。": "A checklist of management risks.",
    "遇到违法违规线索，按公司合规机制及法定渠道处理。": "Use the organisation’s compliance process for concerns.",
    "画出用户需求→交付环节→收入/成本/质量结果；标记你真正能影响的位置。": "Trace a customer need through delivery to revenue, cost or quality. Mark where your team contributes.",
    "一张无敏感信息的业务价值链图。": "A value chain without confidential details.",
    "不负责收入可先从成本、效率、交付质量等经营指标入手。": "Start with cost, speed or delivery quality if you do not own revenue.",
    "为一个业务环节估算单位收入、直接成本、毛贡献，清楚标注估计与财务核定的区别。": "Estimate revenue, direct cost and contribution per unit for one operation. State your assumptions.",
    "一张算式透明的情景分析表。": "A scenario sheet with visible formulas.",
    "没有权限查财务数据时使用公开或经授权的数字作为情景假设。": "Use public or authorised sample figures.",
    "用目标、备选方案、投入、可测收益、失效条件组织预算申请。": "Explain your goal, alternatives, investment, measurable benefit and stop conditions.",
    "一页资源申请材料和指标复盘日期。": "A one-page resource request with a review date.",
    "结果不确定时先申请小规模试点，避免大笔预算赌方向。": "Ask for a small pilot if results are uncertain.",
    "列出交付风险、人员风险、财务风险、客户风险四类，分配责任人与预警信号。": "List delivery, people, financial and customer risks. Agree on signals and owners.",
    "四栏风险登记表。": "A four-part risk register.",
    "对不可量化风险定义观察信号和升级路径。": "Define warning signs and escalation criteria for qualitative risks.",
    "找到一个低价值工作，估算停止后节约的时间和损失，先征得相关负责人同意。": "Identify low-value work and estimate the time saved and cost of stopping it.",
    "一份停止/继续/缩减方案及决策记录。": "Options to stop, continue or scale down, with a decision owner.",
    "不能单方取消关键交付，先做不影响外部承诺的试点。": "Protect commitments and ask before changing delivery.",
    "按照结论、现状、三项证据、可选方案、建议、要谁决策六格写。": "Put the conclusion first. Give context, three pieces of evidence, options, a recommendation and a decision maker.",
    "一份≤1页的决策备忘录。": "A one-page decision memo.",
    "无法下结论时明确数据缺口与最小验证动作。": "Specify the missing evidence and the smallest useful test.",
    "第30秒说清请求，接着用数据、风险、替代方案支持，不用长篇背景。": "State your request in the first 30 seconds. Use data, risks and alternatives to support it.",
    "三分钟稿和至少一次模拟录音。": "A three-minute script and one rehearsal recording.",
    "讲不完就删弱信息，保留决策相关内容。": "Cut anything that does not affect the decision.",
    "分别准备“数据不支持怎么办、失败谁负责、为什么现在做”的事实型回答。": "Anticipate questions about weak evidence, accountability if things fail and why now.",
    "至少9组问题与诚实回答。": "At least nine questions with candid answers.",
    "不知道的数据直接说待核实和回报时间。": "Give a date for checking any unknown facts.",
    "从公开战略目标反推季度结果、关键能力、资源、风险与验收指标。": "Translate a public strategic goal into quarterly outcomes, capabilities, resources and risks.",
    "一份目标分解树。": "A tree of linked objectives.",
    "目标模糊时先要求定义成功指标。": "Ask how success will be measured.",
    "在公司许可范围内发布一篇不含内部数据的行业分析或公开演讲总结。": "With permission, prepare an industry analysis or talk that contains no internal data.",
    "公开可核验的作品链接或匿名稿。": "A public link or an anonymised draft.",
    "有保密或竞业风险则使用公开行业案例。": "Use a public industry case when confidentiality limits apply.",
    "与主管/HR核对晋升时间、可用职级、评审流程、评价人与历史评价标准。": "Check timing, available levels, process and evaluation criteria with your manager or HR.",
    "本人可留存的规则摘要和关键日期。": "An authorised summary and key dates.",
    "不公开的规则只记录经授权可用部分。": "Record only what you may keep.",
    "目标职级每一条要求对应至少一项真实成果及一项反例/风险。": "Match each requirement at the target level to a real outcome and any evidence against readiness.",
    "“要求→证据→证据出处→缺口”四列表。": "A table of requirements, evidence, sources and gaps.",
    "暂时无证据就补任务，不堆形容词。": "Find work that can produce the missing evidence.",
    "向主管展示证据，直接询问当前差距和补齐后何时复核，记录双方一致的内容。": "Show your manager the evidence. Ask what is missing and when you can review progress.",
    "至少三个明确可行动反馈及复核日期。": "Three actionable points and a date.",
    "如果得到含糊承诺，请求具体行为标准而非逼迫承诺结果。": "Ask for observable criteria when a promise is vague.",
    "按业务影响、组织协作、人才培养、经营意识、未来计划五页构造，每页可追溯来源。": "Organise your case around impact, collaboration, people development, commercial decisions and plans.",
    "完整述职初稿与事实核查清单。": "A complete first draft and a fact-check list.",
    "涉及团队成果明确共同贡献，不写成个人独占。": "Name the team’s contribution alongside yours.",
    "预设两次复核仍无窗口时，评估换岗、换团队、外部竞聘、专家路线。": "Decide when to explore a transfer, another team or external opportunities if two reviews produce no opening.",
    "带触发条件的Plan B。": "A backup plan with clear triggers.",
    "不因一次失败冲动裸辞，先验证市场机会。": "Test the market before making a decision.",
    "对比招聘JD中的团队规模、预算和汇报线，警惕只有头衔没有权责的岗位。": "Check headcount, budget and reporting lines behind senior titles in job postings.",
    "3家公司的岗位权责比较表。": "A side-by-side comparison of three companies.",
    "信息不足时在面试中逐条确认，不仅凭title判断。": "Verify unclear responsibilities in interviews.",
    "用“业务盘子/本人职责/管理跨度/关键结果/决策案例”重写经历。": "Describe the business, your authority, team scope, results and key decisions.",
    "两页以内真实简历，敏感数字脱敏。": "An accurate résumé of at most two pages with sensitive figures masked.",
    "无直接下属就明确“项目管理”，不伪称人员管理。": "Describe project leadership accurately if you have no direct reports.",
    "分别选增长、降本、重大风险案例，写出当时选项、依据、取舍、结果与复盘。": "Choose examples of growth, cost reduction and risk. Describe options, evidence, trade-offs, results and lessons.",
    "3张结构化案例卡，允许展示的信息已检查。": "Three case cards cleared for disclosure.",
    "缺案例可选亲自参与的真实项目，不虚构职位与成果。": "Use real work you took part in, with your actual role.",
    "问清岗位前六个月KPI、招聘权限、预算归属、关键团队现状、失败标准。": "Ask about six-month targets, hiring authority, budget, team health and what would count as failure.",
    "10个反向提问和逐项记录。": "Ten questions with responses.",
    "对方回避核心权责时提高风险等级。": "Flag unanswered questions about authority as risk.",
    "按业务影响、汇报线、组织稳定、现金报酬、长期成长、家庭代价评分。": "Rate business impact, reporting line, stability, cash, growth and family costs.",
    "有依据的决策矩阵，不只比较薪资。": "A decision matrix with reasons for each rating.",
    "关键条件未明确前不要确定离职。": "Resolve critical conditions before leaving.",
    "选定一个目标层级、三个能力差距、一个可承担的业务场景。": "Choose a target level, three gaps and one real business problem you could own.",
    "一页90天目标清单。": "A one-page list of 90-day goals.",
    "被日常事务打断时只保留最关键一项目标。": "Protect one priority when daily work interrupts.",
    "完成至少三张项目证据卡并与主管沟通一次评价标准。": "Document three project results and discuss assessment criteria with your manager.",
    "三张证据卡及一次真实反馈。": "Three examples and one piece of direct feedback.",
    "没项目就争取有明确边界的子任务。": "Ask for a clearly bounded part of a project.",
    "推动至少一次跨团队协作和一次一页纸决策建议。": "Lead one collaboration across teams and make a recommendation on one page.",
    "会议行动记录及决策备忘录。": "Agreed meeting actions and a decision memo.",
    "无权推动时先争取负责人赞同。": "Get the owner’s support if you lack authority.",
    "更新能力评分、组织复盘，决定继续积累、内部竞聘还是外部验证。": "Update your skill ratings and hold a review. Decide whether to build more experience, apply internally or test the market.",
    "90天复盘与下一季度计划。": "A 90-day review and a plan for next quarter.",
    "如果组织没有晋升机会，承认外部结构约束。": "Account for the availability of roles in your organisation.",
    "观察业务成果、授权范围、健康与家庭成本、岗位机会是否变化。": "Check whether results, authority, wellbeing, family commitments and opportunities have changed.",
    "季度复盘和三项下一步动作。": "A quarterly review with three next steps.",
    "长期无进展时改策略，不无限延长同一计划。": "Change strategy if progress has stalled for a long time."
};
    const original = new WeakMap();
    function lookup(s) {
      if (Object.prototype.hasOwnProperty.call(strings,s)) return strings[s];

      return s
        .replace(/^更新 (.+) 的状态$/, 'Update the stage for $1')
        .replace(/^删除记录 (.+)$/, 'Remove record for $1')
        .replace(/^(\d+ \/ \d+) 个结果$/, '$1 results')
        .replace(/^证据累计 (\d+) \/ 24；当前证据最少：(.+)。这是自评.*$/,(_,score,names)=>score+' / 24 points. Practise '+names.split('、').map(n=>strings[n]).join(' and ')+'. This is a self-assessment, not a promotion prediction.')
        .replace(/^持续年度保底税前现金：(.+)\n首年如签字费符合兑现条件：(.+)\n另有非保证浮动奖金预估：(.+)（不计入保底）$/,'Guaranteed annual gross pay $1\nFirst year with eligible signing bonus $2\nAdditional variable bonus $3')
        .replace(/^显示 (\d+) 项 · 总计 (\d+) 项$/, 'Showing $1 of $2 tasks')
        .replace(/^已完成 (\d+) \/ (\d+) 项$/, '$1 of $2 done')
        .replace(/^当前显示\s*(\d+) 项$/, '$1 shown')
        .replace(/^(\d+)项$/, '$1 tasks')
        .replace(/^第(\d+)周$/, 'Week $1')
        .replace(/^(\d+(?:\.\d+)?)个月$/, '$1 months')
        .replace(/^约 ([\d,]+) 元$/, 'About ¥$1')
        .replace(/^(\d+ \/ \d+) 天$/, '$1 days')
        .replace(/^(\d+) 薪$/, '$1 months')
        .replace(/^找到 (\d+) \/ (\d+) 部 \/ 本作品$/, '$1 of $2 titles')
        .replace(/^第(\d+)章 · (.*?) · (\d+\/\d+)$/,(_,n,x,f)=>n+' · '+(strings[x]||x)+' · '+f)
        .replace(/^S(\d+-\d+) · (定位|简历|渠道|面试|入职)$/,(_,id,x)=>'S'+id+' · '+strings[x])
        .replace(/^(?:完成：?|标记完成：?)(.*)$/, (z,k)=>strings[k]?'Mark complete — '+strings[k]:z)
        .replace(/(◈ |▥ |▤ |◎ |↗ )?(电影|电视剧|纪录片|书籍|系统思维|决策判断|情绪与自洽|职业与商业|沟通与关系|执行与成长|职业定位|向上管理|价值表达|影响力与协作|带队与晋升|边界与谈判)(?= · |$| \/ )/g, (z,icon,k)=>(icon||'')+(strings[k]||k));
    }
    window.guideTerm = s => english ? lookup(s) : s;
    function translateNode(node){
      const parent=node.parentElement;
      if(!parent || parent.closest('script,style,textarea,svg,#lead,#mast,#support,#practice-note,#manual,.notice-pop,[data-en],[contenteditable]')) return;
      if(parent.closest('#jobRows td') && !parent.matches('option,button') && !parent.hasAttribute('colspan')) return;
      if(original.has(node)){
        const [zh,en]=original.get(node);
        if(node.data===en || node.data===zh){
          const next=t(zh,en);
          if(next!==node.data)node.data=next;
          return;
        }
        original.delete(node);
      }
      if(!english || !/[\u4e00-\u9fff]/.test(node.data))return;
      const source=node.data, s=source.trim();
      const translation=lookup(s);
      if(s===translation) return;
      if(parent.tagName==='OPTION' && !parent.hasAttribute('value'))parent.value=parent.value;
      const en=source.replace(s,()=>translation);
      original.set(node,[source,en]);
      node.data=en;
    }

    // A separate tab keeps the current exercise and scroll position while reading Chinese material.
    const sourceLinks = new WeakMap();
    function setReadingLink(a) {
      if (!sourceLinks.has(a)) {
        const ref = a.getAttribute('href') || '';
        if (!/^(?!https?:|\/|#)[^?#]+\.(?:html|md|pdf)(?:#.*)?$/i.test(ref)) return;
        sourceLinks.set(a, ['href','target','rel','title'].map(name=>[name,a.getAttribute(name)]));
      }
      const saved=sourceLinks.get(a);
      if (!english) {
        for(const [name,value] of saved) {
          if (value===null) a.removeAttribute(name); else a.setAttribute(name,value);
        }
        return;
      }
      a.target='_blank';
      a.relList.add('noopener');
      a.title='Original in Chinese · Close the new tab to return';
    }
    function localizeReader(scope){
      if(scope.nodeType===1) {
        if(scope.matches('a[href]')) setReadingLink(scope);
        scope.querySelectorAll('a[href]').forEach(setReadingLink);
      }
      if(scope.nodeType===3) return translateNode(scope);
      if(scope.nodeType!==1 || scope.matches('script,style,textarea,svg,#lead,#mast,#support,#practice-note,#manual,[data-en]'))return;
      const nodes=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
      while(nodes.nextNode())translateNode(nodes.currentNode);
      for (const el of [scope,...scope.querySelectorAll('[placeholder],[aria-label]')]) {
        if (el.closest('#lead,#mast,#support,#practice-note,#manual,[data-label-en]'))continue;
        for(const attr of ['placeholder','aria-label']) {
          if (!el.hasAttribute(attr)) continue;
          const key='data-original-'+attr;
          const value=el.getAttribute(key)||el.getAttribute(attr);
          const en=lookup(value);
          if(value!==en){
            el.setAttribute(key,value);
            el.setAttribute(attr,t(value,en));
          }
        }
      }
    }
    new MutationObserver(records=>{
      if(!english)return;
      for(const record of records){
        if(record.type==='characterData')translateNode(record.target);
        else record.addedNodes.forEach(localizeReader);
      }
    }).observe(document.body,{childList:true,subtree:true,characterData:true});


    function applyLanguage() {
      clearCopyFeedback();
      root.lang=t('zh-CN','en');
      document.title=t(title,"Path to an executive role · Andy");
      summary.content=t(abstract,"Find your next leadership responsibility, assess six skills and practise with 50 project-based tasks.");
      locale.textContent=t('EN','中文');
      locale.lang=t('en','zh-CN');
      locale.setAttribute('aria-label',t('EN · Switch to English','中文 · 切换为中文'));
      all('[data-en]').forEach(el => {
        if (!el.hasAttribute('data-zh')) el.dataset.zh=el.textContent;
        el.textContent=t(el.dataset.zh,el.dataset.en);
      });
      all('[data-label-en]').forEach(el => {
        if (!el.dataset.labelZh) el.dataset.labelZh=el.getAttribute('aria-label');
        el.setAttribute('aria-label',t(el.dataset.labelZh,el.dataset.labelEn));
      });
      by('en-hint').hidden=!english;
      if (choices.length) choose(active);
      else { update(); refreshPractice(); }
      by('en-hint').textContent="Chinese originals open in a new tab. Close that tab to return to this exercise.";
      localizeReader(document.body);
    }
    locale.onclick = () => {
      english=!english;
      try { localStorage.setItem(prefs,t('zh','en')); } catch {}
      if (params.has('lang')) {
        const here=new URL(location.href);
        here.searchParams.delete('lang');
        try { history.replaceState(null,'',here); } catch {}
      }
      applyLanguage();
    };
    refreshPractice=mountPractice({
      "cases": {
        "focus": [
          [
            "岗位对照",
            "Role fit"
          ],
          [
            "目标岗位的责任",
            "Responsibility in the role"
          ],
          [
            "我能拿出的证据",
            "Evidence I can show"
          ]
        ],
        "expert": [
          [
            "成果说明",
            "Impact statement"
          ],
          [
            "我改变了什么",
            "What I changed"
          ],
          [
            "怎么验证结果",
            "How to verify it"
          ]
        ],
        "owner": [
          [
            "项目交付约定",
            "Project handoff"
          ],
          [
            "两个团队的共同目标",
            "Shared goal"
          ],
          [
            "谁在何时按什么标准验收",
            "Acceptance criteria, owner and date"
          ]
        ],
        "manager": [
          [
            "授权约定",
            "Delegation plan"
          ],
          [
            "交给同事的决定",
            "Decision to delegate"
          ],
          [
            "需要我介入的条件",
            "When to involve me"
          ]
        ],
        "director": [
          [
            "项目取舍说明",
            "Portfolio decision"
          ],
          [
            "要保留的项目和理由",
            "Project to keep and why"
          ],
          [
            "准备暂停哪项投入",
            "Investment to pause"
          ]
        ],
        "candidate": [
          [
            "晋升陈述",
            "Promotion case"
          ],
          [
            "已承担的更高职责",
            "Next-level responsibility"
          ],
          [
            "独立交付的结果",
            "Outcome I owned"
          ]
        ],
        "start": [
          [
            "履新权责清单",
            "Decision rights"
          ],
          [
            "能独立决定的事项",
            "Decisions I own"
          ],
          [
            "需要会签或上报的事项",
            "Decisions to escalate or review"
          ]
        ]
      },
      "site": "how-to-become-an-executive",
      "purpose": [
        "把责任和证据写在一起",
        "Connect a responsibility to evidence"
      ],
      "service": [
        [
          "高管陪跑",
          "Leadership coaching"
        ],
        [
          "想确认晋升差距？可了解如何与导师梳理职责、证据和下一阶段目标。",
          "Review responsibilities, promotion evidence and next steps with a mentor."
        ]
      ],
      "target": "executive",
      "mode": "record"
    });
    applyLanguage();
  };
  // The build inlines this script after the task cards. Localize before the first paint.
  init();
})();
