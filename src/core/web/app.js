/* 統一確認彈窗：替代原生 confirm，支持 ESC / 點遮罩取消、Enter 確認 */
const confirmDialog=(message,opts={})=>new Promise(resolve=>{
  const mask=$('#confirm-modal'),ok=$('#confirm-ok'),cancel=$('#confirm-cancel'),close=$('#confirm-close');
  if(!mask)return resolve(window.confirm(message));
  $('#confirm-title').textContent=opts.title||_t('提示');
  $('#confirm-message').textContent=message;
  ok.textContent=opts.confirmText||_t('確定');
  cancel.textContent=opts.cancelText||_t('取消');
  ok.classList.toggle('danger',opts.danger!==false);
  mask.hidden=false;
  const done=value=>{
    mask.hidden=true;
    document.removeEventListener('keydown',onKey);
    ok.onclick=cancel.onclick=close.onclick=mask.onclick=null;
    resolve(value);
  };
  const onKey=e=>{if(e.key==='Escape')done(false);else if(e.key==='Enter')done(true)};
  ok.onclick=()=>done(true);cancel.onclick=()=>done(false);close.onclick=()=>done(false);
  mask.onclick=e=>{if(e.target===mask)done(false)};
  document.addEventListener('keydown',onKey);
  setTimeout(()=>ok.focus(),0);
});
const state={settings:{},messages:0};const $=selector=>document.querySelector(selector);const $$=selector=>document.querySelectorAll(selector);
/* ============ 界面中英切換（i18n） ============ */
const UI_I18N_ZH_EN={
'对话':'Chat','GAN 思考':'GAN Thoughts','Skill 输出':'Skill Output','系统状态':'System Status','设置':'Settings',
'检查中':'Checking…','在线':'Online','离线':'Offline','本地模型':'Local Model','读取中':'Loading…','消息数量':'Messages',
'OpenAI compatible':'OpenAI compatible','你好，我已准备好。':'Hi, I\'m ready.',
'输入消息...（右下角麦克风可开启语音对话，回形针可上传文件）':'Type a message… (mic for voice, paperclip for files)',
'发送':'Send','实时输出（含闲时思考与社交活动）':'Live stream (idle thoughts & social activity)','等待思考事件...':'Waiting for thought events…',
'Skill 执行输出':'Skill execution output','运行日志':'runtime log','暂无 Skill 输出。':'No skill output yet.',
'API 服务':'API Service','模型':'Model','系統版本':'Version',
'显示风格':'Display','基本配置':'Basic','提示词与规则表':'Prompts & Rules','技能管理':'Skills','安全性':'Security',
'调整面板的显示方式。':'Customize how the panel looks.','语言':'Language','主题':'Theme','動畫速度':'Animation speed',
'快':'Fast','標準':'Standard','慢（推薦）':'Slow (recommended)','很慢':'Very slow',
'在右下角顯示 Live2D 形象（Aize 說話時會動）':'Show Live2D avatar at bottom-right (Aize moves while speaking)',
'模型、推理和连接参数。':'Model, inference and connection parameters.','模型名称':'Model name','自定义模型路径':'Custom model path','LLM 服务 URL':'LLM service URL',
'最大 Tokens':'Max Tokens','技能提示词':'Skills prompt','启用 GAN 思考':'Enable GAN thinking','主动打破沉默':'Proactively break silence',
'手機端播放 Aize 語音（回覆自動朗讀）':'Mobile: play Aize voice (auto-read replies)','桌面端播放 Aize 語音（Live2D 形象開口）':'Desktop: play Aize voice (Live2D speaks)',
'Guard 与反制措施的运行策略。':'Guard and countermeasure runtime strategy.','启用 Guard':'Enable Guard','Guard 自动启动':'Guard auto-start','Guard 防火墙':'Guard firewall',
'网络监控':'Network monitor','系统监控':'System monitor','启用反制措施':'Enable countermeasures','反制实验室模式':'Countermeasure lab mode',
'Guard 间隔（秒）':'Guard interval (sec)','最大警告数':'Max warnings','反制冷却（秒）':'Countermeasure cooldown (sec)',
'网络访问':'Network access','允许局域网设备访问此面板':'Allow LAN devices to access this panel',
'开启后，同一局域网的设备可通过 http://<本机IP>:8082 访问；关闭时仅本机可访问（立即生效）。':'When on, devices on the same LAN can access via http://<local-ip>:8082; when off, only this machine (immediate).',
'账户登录':'Account login','账户名':'Username','留空表示不启用登录':'Leave blank to disable login','密码':'Password','留空不修改':'Leave blank to keep current',
'设置账户名和密码后，打开面板需先登录；清空账户名并保存即可关闭登录。':'After setting username & password, the panel requires login; clear username & save to disable login.',
'啟用或停用 Aize 可用的 Skill，變更後立即生效。':'Enable or disable Aize\'s Skills; changes take effect immediately.',
'技能列表載入中…首次打開需掃描全部技能，可能要等十幾秒。':'Loading skill list… first open scans all skills, may take ~10s.',
'直接编辑 Aize 的人设与说话规则（agent_prompt.txt），保存后下一句回复立即生效，无需重启。':'Edit Aize\'s persona & speech rules (agent_prompt.txt); saved changes apply to the next reply, no restart needed.',
'提示词加载中…':'Loading prompt…','保存提示词':'Save prompt','因果规则表':'Causal Rule Table','新增规则':'Add rule',
'规则表随设置页加载。':'Rule table loads with the settings page.',
'统一格式：因为<原因>，所以你要<结果和行动>。所有启用的规则会按顺序直接追加到主提示词后面，不做关键词匹配；大部分规则是引导，原則性規則会优先列出且不可删除或停用。':'Format: because <cause>, therefore <action>. All enabled rules are appended in order to the main prompt (no keyword matching); most are guidance, principle rules are listed first and cannot be deleted or disabled.',
'打开此设置项时加载规则表。':'Loads when you open this section.',
'保存设置':'Save settings','提示':'Notice','確定':'OK','取消':'Cancel',
'已保存':'Saved','保存失败':'Save failed','读取失败':'Load failed',
'正在執行 Skill…':'Running Skill…','輸出 Output':'Output','思考中...':'Thinking…','錯誤：AI 沒有產生任何有效內容':'Error: AI produced no valid content',
'请求失败':'Request failed','文件還在上傳中，請稍候再發送':'Files are still uploading, please wait','判斷要不要打斷…':'Deciding whether to interrupt…',
'判斷器不可用':'Interrupt judge unavailable','中斷判斷':'Interrupt decision',
'拖動移動 Aize，雙擊回到默認位置':'Drag to move Aize, double-click to reset',
'收合侧边栏':'Collapse sidebar','上傳文件':'Upload file','開啟語音對話':'Start voice conversation','關閉':'Close',
'未设置':'Not set','未设置密码':'No password set','已设置密码（留空不修改）':'Password set (leave blank to keep)',
'Thinking Engine':'Thinking Engine'
};
/* 需要跳過的動態內容容器（氣泡 / 思考流 / Skill 輸出 / 規則列表），避免翻譯用戶數據 */
function _isDynamicArea(el){
  if(!el)return false;
  let n=el;
  while(n&&n.nodeType===1){
    if(n.id&&['messages','thought-output','skill-output','causal-rules-list','skills-list','prompt-editor','confirm-message'].includes(n.id))return true;
    if(n.classList&&(n.classList.contains('message')||n.classList.contains('skill-output')||n.classList.contains('thought-log')||n.classList.contains('reply-text')))return true;
    n=n.parentNode;
  }
  return false;
}
/* 當前語言：English → en，否則 zh */
function currentLang(){return (state.settings&&state.settings.language)==='English'?'en':'zh'}
function _t(zh){if(currentLang()==='zh')return zh;return UI_I18N_ZH_EN.hasOwnProperty(zh)?UI_I18N_ZH_EN[zh]:zh}
function applyUiLanguage(){
  const en=currentLang()==='en';
  const walk=(root)=>{
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT,null);
    let node;
    while((node=walker.nextNode())){
      /* 跳過 <select> 的 <option>：其文本即提交值，翻譯會破壞後端匹配 */
      if(node.tagName==='OPTION')continue;
      if(_isDynamicArea(node))continue;
      /* 葉子文本：元素沒有元素子節點時才替換其純文本 */
      const hasElChild=[...node.childNodes].some(c=>c.nodeType===1);
      if(!hasElChild){
        const raw=node.textContent;
        const key=(raw||'').trim();
        if(key&&UI_I18N_ZH_EN.hasOwnProperty(key)){
          if(!node.dataset.zhText)node.dataset.zhText=raw;
          node.textContent=en?UI_I18N_ZH_EN[key]:node.dataset.zhText;
        }
      }
      /* placeholder / title / aria-label */
      for(const attr of['placeholder','title','aria-label']){
        const v=node.getAttribute(attr);
        if(!v)continue;
        const key=v.trim();
        if(!UI_I18N_ZH_EN.hasOwnProperty(key))continue;
        /* dataset 屬性名不允許連字符：aria-label → zhAriaLabel（對應 data-zh-aria-label） */
        const ds='zh'+attr.split('-').map(s=>s.charAt(0).toUpperCase()+s.slice(1)).join('');
        if(!node.dataset[ds])node.dataset[ds]=v;
        node.setAttribute(attr,en?UI_I18N_ZH_EN[key]:node.dataset[ds]);
      }
    }
  };
  walk(document.body);
}
/* ============================================ */
/* 手機端/桌面端語音播放由兩個獨立開關控制 */
const isMobileDevice=/Android|iPhone|iPad|iPod|Mobile|HarmonyOS/i.test(navigator.userAgent);
/* 401 統一處理：任何 API 返回未登錄 → 刷新頁面（服務器會在 / 返回登錄頁） */
const rawFetch=window.fetch.bind(window);window.fetch=(...args)=>rawFetch(...args).then(r=>{if(r.status===401){location.reload()}return r});
const basicSettings=$('[data-section-view="basic"]');basicSettings.insertAdjacentHTML('afterbegin','<div class="openai-settings"><label><input name="openai_enabled" type="checkbox">启用 OpenAI API 模式（默认关闭）</label><label>OpenAI API Key<input name="openai_api_key" type="password" placeholder="留空则使用本地模型"></label><label>OpenAI Base URL<input name="openai_base_url" placeholder="https://api.openai.com/v1"></label><label>OpenAI 模型<input name="openai_model" placeholder="gpt-4o-mini"></label><label>视觉模型（分析上传的图片用，留空沿用对话模型）<input name="vision_model" placeholder="如 gpt-4o / qwen-vl-max"></label></div>');
/* 富文本渲染：轉義 HTML 後再套用輕量 Markdown（標題/粗體/斜體/行內碼/代碼塊/列表/鏈接）。
   歷史記錄與流式結尾都走這裡，保證刷新前後排版一致，不會退化成純文字。 */
function escHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function renderRich(el,text){let src=String(text||'');src=src.replace(/\[\s*motion\s*[:：]\s*[A-Za-z][\w\-]*\s*(?:[:：\s]+\s*\d+\s*)?\]/gi,'').trim();const parts=src.split('```');el.innerHTML=parts.map((p,i)=>{if(i%2===1){const j=p.indexOf('\n');const code=j>=0?p.slice(j+1):p;return `<pre><code>${escHtml(code)}</code></pre>`}let h=escHtml(p);h=h.replace(/`([^`\n]+)`/g,'<code>$1</code>');h=h.replace(/^#{1,6} (.+)$/gm,'<div class="md-h">$1</div>');h=h.replace(/^\s*[-*] (.+)$/gm,'<div class="md-li">• $1</div>');h=h.replace(/^\s*\d+\. (.+)$/gm,'<div class="md-li">$1</div>');h=h.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');h=h.replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>');h=h.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');return h.replace(/\n/g,'<br>')}).join('');el.classList.add('rich-text')}
function updateChatEmpty(){const panel=document.getElementById('chat-panel');const box=document.getElementById('messages');if(!panel||!box)return;panel.classList.toggle('empty',box.children.length===0)}
function addMessage(text,role){const item=document.createElement('div');item.className=`message ${role}`;/* 流式期間先保持 pre-wrap 純文字，等收尾再 renderRich */if(role==='assistant'&&text)renderRich(item,text);else item.textContent=text;$('#messages').appendChild(item);$('#messages').scrollTop=$('#messages').scrollHeight;updateChatEmpty();return item}
function appendUsage(root,usage){if(!root||!usage)return;const el=document.createElement('div');el.className='usage-info';el.textContent=`✓ 完成 · 上下文 ${usage.prompt_chars||0} 字（≈${usage.prompt_tokens_est||0} tokens） · 輸出 ${usage.completion_chars||0} 字（≈${usage.completion_tokens_est||0} tokens） · 耗時 ${usage.elapsed||0}s`;root.appendChild(el)}
function showView(name){$$('.view').forEach(view=>view.classList.toggle('active',view.id===`view-${name}`));$$('.nav-item[data-view]').forEach(item=>item.classList.toggle('active',item.dataset.view===name));const labels={chat:['对话','Chat'],thoughts:['GAN 思考','GAN Thoughts'],skills:['Skill 输出','Skill Output'],status:['系统状态','System Status'],settings:['设置','Settings']}[name];const label=labels?(currentLang()==='en'?labels[1]:labels[0]):name;$('#page-title').textContent=label;$('#view-label').textContent=label;$('#sidebar').classList.remove('open')}
async function loadSettings(){const response=await fetch('/api/settings');state.settings=await response.json();for(const [key,value] of Object.entries(state.settings)){const field=$(`#settings-form [name="${key}"]`);if(!field)continue;if(field.type==='checkbox')field.checked=Boolean(value);else field.value=value}const pwField=$('#settings-form [name="web_auth_password"]');if(pwField)pwField.placeholder=state.settings.web_auth_enabled?_t('已设置密码（留空不修改）'):_t('未设置密码');$('#model-name').textContent=state.settings.model_name||_t('未设置');applyUiPrefs();applyUiLanguage()}
/* ====================== 右下角 Live2D 形象 + 動畫速度 ====================== */
const live2dWidget={
  el:null,frame:null,enabled:false,
  apply(on){this.enabled=!!on;if(!this.el)return;if(on&&!this.frame.src)this.frame.src=this.frame.dataset.src;this.el.style.display=on?'block':'none';document.body.classList.toggle('live2d-active',this.enabled);},
  /* 推命令給 Live2D 頁面（說話/動作）；失敗靜默不影響聊天 */
  push(cmd){if(!this.enabled)return;fetch('/api/live2d/command',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(cmd)}).catch(()=>{});},
  onSpeakStart(){document.body.classList.add('aize-speaking');},
  /* 本頁語音播放開著時音頻由本頁播，這裡只讓形象動；否則形象按「桌面端播放」開關自己開口說 */
  onReply(text){if(voice.speakActive())return;const s=state.settings||{};const want=isMobileDevice?!!s.tts_mobile_enabled:!!s.tts_desktop_enabled;if(!want)return;const t=String(text||'').replace(/\s+/g,' ').trim();if(t)this.push({type:'speak',text:t.slice(0,400),mobile:!!s.tts_mobile_enabled,desktop:!!s.tts_desktop_enabled});}
};
function applyUiPrefs(){
  live2dWidget.apply(state.settings.live2d_enabled!==false&&String(state.settings.live2d_enabled)!=='false');
  document.documentElement.style.setProperty('--anim-mult',state.settings.animation_speed||'1.5');
  /* 語音引擎被關掉時立即停止正在播的語音（純 TTS 模式；麥克風對話模式不受影響） */
  const devTts=state.settings?(isMobileDevice?state.settings.tts_mobile_enabled:state.settings.tts_desktop_enabled):false;
  if(!devTts&&typeof voice!=='undefined'&&!voice.on){try{voice._abortPlayback();voice.speakBuf='';}catch(e){}}
}
/* Live2D 浮窗拖動：手柄 pointer capture 後即使滑過 iframe 事件也不丟；
   位置存 localStorage，刷新保留，雙擊手柄歸位 */
(function initLive2dDrag(){
  const box=$('#live2d-box'), frame=$('#live2d-widget'), handle=$('#live2d-drag');
  live2dWidget.el=box; live2dWidget.frame=frame;
  const place=(l,t)=>{box.style.left=l+'px';box.style.top=t+'px';box.style.right='auto';box.style.bottom='auto';};
  try{
    const p=JSON.parse(localStorage.getItem('live2d_pos')||'null');
    if(p&&typeof p.left==='number'&&typeof p.top==='number'){
      /* 還原時夾回視窗內：換螢幕/改解析度/縮放後舊座標可能在畫面外，導致浮窗「消失」 */
      const m=40;
      const l=Math.min(Math.max(m,p.left),Math.max(m,innerWidth-box.offsetWidth-m));
      const t=Math.min(Math.max(0,p.top),Math.max(0,innerHeight-box.offsetHeight-m));
      place(l,t);
    }
  }catch(e){}
  let drag=null;
  handle.addEventListener('pointerdown',e=>{
    e.preventDefault();
    const r=box.getBoundingClientRect();
    drag={dx:e.clientX-r.left,dy:e.clientY-r.top};
    try{handle.setPointerCapture(e.pointerId);}catch(err){}
  });
  handle.addEventListener('pointermove',e=>{
    if(!drag)return;
    const maxL=innerWidth-box.offsetWidth, maxT=innerHeight-box.offsetHeight;
    const l=Math.min(Math.max(0,e.clientX-drag.dx),maxL);
    const t=Math.min(Math.max(0,e.clientY-drag.dy),maxT);
    place(l,t);
  });
  const end=()=>{
    if(!drag)return; drag=null;
    const r=box.getBoundingClientRect();
    try{localStorage.setItem('live2d_pos',JSON.stringify({left:Math.round(r.left),top:Math.round(r.top)}));}catch(e){}
  };
  handle.addEventListener('pointerup',end);
  handle.addEventListener('pointercancel',end);
  handle.addEventListener('dblclick',()=>{
    try{localStorage.removeItem('live2d_pos');}catch(e){}
    box.style.left=box.style.top=box.style.right=box.style.bottom='';
  });
})();
async function checkHealth(){try{const response=await fetch('/health');if(!response.ok)throw Error();$('#status').textContent=_t('在线');$('#api-health').textContent=_t('在线')}catch(error){$('#status').textContent=_t('离线');$('#api-health').textContent=_t('离线')}}
/* 刷新頁面後重建聊天：優先使用結構化時間線（思考行/命令區塊/正文分離，
   與實時流式渲染一致），時間線不可用時降級為 memory.json 純文本歷史 */
const THOUGHT_LABELS={gan_decision:'GAN 決策',gan_topic:'議題',gan_argument:'正方論點',gan_counter_argument:'反方論點',gan_synthesis:'綜合結論',solve_mode:'Solve 模式',skill:'Skill',gan:'思考'};
async function loadChatHistory(){
  const box=$('#messages');
  try{
    const data=await(await fetch('/api/chat/timeline')).json();
    const turns=data.turns||[];
    if(turns.length){
      let count=0;
      for(const turn of turns){
        const u=(turn.display_user!==undefined&&turn.display_user!==null)?turn.display_user:(turn.user||'');
        const attach=(turn.attachments||[]).map(a=>`📎 ${a.name||''}`).filter(Boolean).join('\n');
        if((u||'').trim()||attach){addMessage(attach?(u?u+'\n'+attach:attach):u,'user');count++}
        const items=turn.items||[];
        if(!items.length)continue;
        const reply=document.createElement('div');reply.className='message assistant';
        const thoughtLog=document.createElement('div');thoughtLog.className='thought-log';
        const streamRoot=document.createElement('div');streamRoot.className='skill-output';
        for(let idx=0;idx<items.length;idx++){
          let it=items[idx];
          /* 連續文本塊合併：後端按句子/片段存時間線，分開渲染會把代碼塊和段落切碎 */
          if(it.k==='text'){
            let merged=it.c||'';
            while(idx+1<items.length&&items[idx+1].k==='text'){idx++;merged+=items[idx].c||''}
            it={k:'text',c:merged};
          }
          if(it.k==='thought'){
            const line=document.createElement('div');
            line.className='thought-line '+(it.t?'t-'+it.t:'');
            line.dataset.label=THOUGHT_LABELS[it.t]||'思考';
            line.textContent=(it.c||'').replace(/^\[[^\]]+\]\s*/,'');
            thoughtLog.appendChild(line);
          }else if(it.k==='command_start'){
            const l=document.createElement('div');l.className='skill-cmd-start';
            l.textContent='⚙ '+((it.c&&!/"skill"/i.test(it.c))?it.c:'正在執行 Skill…');streamRoot.appendChild(l);
          }else if(it.k==='command_result'){
            const wrap=document.createElement('div');wrap.className='skill-cmd-result';
            const lab=document.createElement('div');lab.className='skill-cmd-label';lab.textContent='輸出 Output';
            const pre=document.createElement('pre');pre.textContent=(it.c||'').replace(/\s+$/,'');
            wrap.appendChild(lab);wrap.appendChild(pre);streamRoot.appendChild(wrap);
          }else{
            const n=document.createElement('div');n.className='reply-text';renderRich(n,it.c||'');
            streamRoot.appendChild(n);
          }
        }
        if(turn.usage)appendUsage(streamRoot,turn.usage);
        if(turn.pending){const ph=document.createElement('div');ph.className='thought-line';ph.dataset.label='生成中';ph.textContent='這一輪還在生成，重新整理可看到最新進度';streamRoot.appendChild(ph)}
        if(thoughtLog.children.length)reply.appendChild(thoughtLog);
        if(streamRoot.children.length)reply.appendChild(streamRoot);
        if(reply.children.length){box.appendChild(reply);count++}
      }
      box.scrollTop=box.scrollHeight;
      state.messages=count;$('#message-count').textContent=count;
      updateChatEmpty();
      return;
    }
  }catch(e){/* 時間線不可用（舊版後端），降級為記憶庫歷史 */}
  try{const data=await (await fetch('/api/chat/history')).json();const list=data.messages||[];if(!list.length)return;for(const m of list){const item=document.createElement('div');item.className=`message ${m.role==='user'?'user':'assistant'}`;if(m.role==='user'){item.textContent=m.content}else{/* 記憶庫原文含 THOUGHT: 標籤時，重建思考框與正文，避免刷新後露出一大段標籤 */if(m.thought){const tl=document.createElement('div');tl.className='thought-log';const line=document.createElement('div');line.className='thought-line';line.dataset.label='思考';line.textContent=m.thought;tl.appendChild(line);item.appendChild(tl)}const so=document.createElement('div');so.className='skill-output';const n=document.createElement('div');n.className='reply-text';renderRich(n,m.content);so.appendChild(n);item.appendChild(so)}box.appendChild(item)}box.scrollTop=box.scrollHeight;state.messages=list.length;$('#message-count').textContent=list.length}catch(e){/* 歷史加載失敗不影響聊天 */}updateChatEmpty()}
async function refreshStatus(){try{const data=await (await fetch('/api/status')).json();$('#message-count').textContent=data.messages.length;$('#model-name').textContent=data.model||_t('本地模型');const av=$('#app-version');if(av)av.textContent=data.version?('v'+data.version):'—'}catch(error){/* 輪詢失敗保持安靜，健康檢查會更新離線狀態 */}}
$('#collapse-sidebar').onclick=()=>$('#sidebar').classList.toggle('collapsed');{const bh=document.getElementById('brand-home');if(bh)bh.onclick=()=>showView('chat')}{const sc=document.getElementById('settings-close');if(sc)sc.onclick=()=>showView('chat')}$('#open-sidebar').onclick=()=>$('#sidebar').classList.add('open');$$('.nav-item[data-view]').forEach(item=>item.onclick=()=>showView(item.dataset.view));$$('.settings-tab').forEach(tab=>tab.onclick=()=>{$$('.settings-tab').forEach(item=>item.classList.remove('active'));$$('.settings-section').forEach(item=>item.classList.remove('active'));tab.classList.add('active');$(`[data-section-view="${tab.dataset.section}"]`).classList.add('active')});
/* 中斷判斷：Aize 還在輸出時主人又發了新消息 → 先讓後端子 Agent 判定要不要打斷 */
const chatGate={busy:false,judging:false,abort:null,queue:[]};
async function judgeInterrupt(text){
  try{const r=await fetch('/api/chat/interrupt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})});
    if(!r.ok)return{interrupt:true,reason:'判斷器不可用'};
    return await r.json();
  }catch(e){return{interrupt:true,reason:'判斷器不可用'}}
}
function flushPending(){
  if(chatGate.busy||!chatGate.queue.length)return;
  const p=chatGate.queue.shift();
  /* 續接原話題不是主人說的話：氣泡隱藏，改成思考區的一行提示 */
  const note=p.postAction==='resume_prev'&&p.prevQuestion?`回到剛才被打斷的話題：${p.prevQuestion}`:'';
  const hint=note?`主人要你接著回答剛才被打斷的話題：「${(p.prevQuestion||'').slice(0,500)}」。從中斷處繼續，不要重複已經說過的內容。`:'';
  runChatTurn(p.text,p.atts,{postAction:p.postAction,prevQuestion:p.prevQuestion,hideUser:!!note||!!p.shown,thoughtNote:note,systemHint:hint||undefined});
}
async function runChatTurn(text,atts,opts){
  /* 續接／拒絕換話題的回覆不重複插入使用者氣泡 */if(!(opts&&opts.hideUser))addMessage(atts.length?((text?text+'\n':'')+atts.map(a=>`📎 ${a.name}`).join('\n')):text,'user');$('#prompt').value='';uploadUI.clear();voice.beginTurn();const reply=addMessage('','assistant');const thoughtLog=document.createElement('div');thoughtLog.className='thought-log';reply.appendChild(thoughtLog);/* 續接/系統提示不是主人說的話，放進思考區而不是對話氣泡 */if(opts&&opts.thoughtNote){const n=document.createElement('div');n.className='thought-line';n.dataset.label='續接';n.textContent=opts.thoughtNote;thoughtLog.appendChild(n);}/* 回覆文本塊與命令塊按事件到達順序交錯插入，避免 followup 總結出現在命令框上方 */const streamRoot=document.createElement('div');streamRoot.className='skill-output';reply.appendChild(streamRoot);let textNode=document.createElement('div');textNode.className='reply-text';textNode.textContent='思考中...';streamRoot.appendChild(textNode);let firstCommand=true;const appendText=()=>{if(!textNode||!textNode.isConnected||streamRoot.lastElementChild!==textNode){textNode=document.createElement('div');textNode.className='reply-text';streamRoot.appendChild(textNode);}return textNode};const clearThinking=()=>{const n0=streamRoot.querySelector('.reply-text');if(n0&&n0.textContent==='思考中...')n0.textContent='';};const addCommand=(ev,c)=>{/* 第一條命令到達：刪除命令前的所有解釋性文字，避免「好的我來幫你…」打斷工作流；命令完成後的總結在命令框之後，不受影響 */if(ev==='command_start'&&firstCommand){firstCommand=false;streamRoot.querySelectorAll('.reply-text').forEach(n=>n.remove());}clearThinking();/* 命令狀態行之後到達的文本要開新文本塊，保證到達順序即顯示順序 */textNode=null;if(ev==='command_start'){const l=document.createElement('div');l.className='skill-cmd-start';l.textContent='⚙ '+((c&&!/"skill"/i.test(c))?c:'正在執行 Skill…');streamRoot.appendChild(l);}else{const box=document.createElement('div');box.className='skill-cmd-result';const lab=document.createElement('div');lab.className='skill-cmd-label';lab.textContent='輸出 Output';const pre=document.createElement('pre');pre.textContent=(c||'').replace(/\s+$/,'');box.appendChild(lab);box.appendChild(pre);streamRoot.appendChild(box);}};const thoughtLabels={gan_decision:'GAN 決策',gan_topic:'議題',gan_argument:'正方論點',gan_counter_argument:'反方論點',gan_synthesis:'綜合結論',solve_mode:'Solve 模式',skill:'Skill',gan:'思考'};const addThought=(t,c)=>{clearThinking();const line=document.createElement('div');line.className='thought-line '+(t?'t-'+t:'');line.dataset.label=thoughtLabels[t]||'思考';line.textContent=(c||'').replace(/^\[[^\]]+\]\s*/,'');thoughtLog.appendChild(line);$('#messages').scrollTop=$('#messages').scrollHeight};try{chatGate.busy=true;chatGate.abort=new AbortController();const reqText=(opts&&opts.mergeWith)?`${opts.mergeWith}\n\n【主人補充】${text}`:text;const askBody=()=>JSON.stringify({messages:[{role:'user',content:reqText}],stream:true,attachments:atts,system_hint:(opts&&opts.systemHint)||undefined});let response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},signal:chatGate.abort.signal,body:askBody()});/* 中斷後舊回合可能還沒釋放鎖：短暫重試，避免誤報 409 */let retries=0;while(response.status===409&&retries<40){await new Promise(r=>setTimeout(r,125));response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},signal:chatGate.abort.signal,body:askBody()});retries++}if(!response.ok){const data=await response.json().catch(()=>({}));const err=new Error(data.error?.message||'请求失败');err.status=response.status;throw err}
const reader=response.body?.getReader();if(!reader){throw Error('该浏览器不支持流式响应');}
const decoder=new TextDecoder();let buffer='';let sawContent=false;let replyText='';let usage=null;while(true){const {value,done}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});const parts=buffer.split('\n\n');buffer=parts.pop()||'';for(const part of parts){const line=part.trim();if(!line.startsWith('data:'))continue;const payload=line.slice(5).trim();if(!payload||payload==='[DONE]')continue;try{const data=JSON.parse(payload);if(data.usage)usage=data.usage;const content=data.choices?.[0]?.delta?.content;if(data.error){addThought('error',content||'生成失敗');}else if(data.command_event){addCommand(data.command_event,content);}else if(data.thought){addThought(data.thought_type||'',content);}else if(typeof content==='string'&&content){const safe=String(content).replace(/\{[^{}]*"skill".*/s,'');if(!safe)continue;const n=appendText();if(n.textContent==='思考中...')n.textContent='';n.textContent+=safe;if(!sawContent)live2dWidget.onSpeakStart();sawContent=true;replyText+=safe;voice.feed(safe);}if(data.choices?.[0]?.finish_reason==='stop'){if(!sawContent){reply.textContent='錯誤：AI 沒有產生任何有效內容';}}}catch(error){console.warn('Stream parse error',error,payload)}}}
if(!sawContent){reply.textContent='錯誤：AI 沒有產生任何有效內容';voice.cancel();document.body.classList.remove('aize-speaking');}else{/* 收尾：去掉每個文本塊首部空行；把「思考下一步」狀態行標記為完成，避免看起來永久卡死 */streamRoot.querySelectorAll('.reply-text').forEach(n=>{renderRich(n,n.textContent.replace(/^\n+/,''))});streamRoot.querySelectorAll('.skill-cmd-start').forEach(el=>{if(/thinking about the next step/.test(el.textContent))el.textContent=el.textContent.replace('⚙','✓')});live2dWidget.onReply(replyText);appendUsage(streamRoot,usage);voice.flush();/* 沒開 TTS：語音不會啟動，直接顯回 Skill 框 */if(!voice.speakActive())setTimeout(()=>document.body.classList.remove('aize-speaking'),120);}
state.messages++;$('#message-count').textContent=state.messages}catch(error){if(error&&error.name==='AbortError'){/* 被新消息打斷：保留已輸出片段並補上排版，不再提示錯誤 */streamRoot.querySelectorAll('.reply-text').forEach(n=>{if(n.textContent.trim()&&n.textContent!=='思考中...')renderRich(n,n.textContent)});reply.classList.add('interrupted')}else{voice.cancel();if(error.status===409){reply.textContent=error.message;reply.classList.add('busy-notice');$('#prompt').value=text}else{reply.textContent=`请求失败：${error.message}`}}}finally{chatGate.busy=false;chatGate.abort=null;const po=opts||{};/* 判定器要求答完新问题后回到原话题：把原问题作为续接请求排到隊列 */if(po.postAction==='resume_prev'&&po.prevQuestion){chatGate.queue.unshift({text:po.prevQuestion,atts:[],postAction:'resume_prev',prevQuestion:po.prevQuestion,shown:false})}flushPending()}};
$('#chat-form').onsubmit=async event=>{event.preventDefault();const text=$('#prompt').value.trim();const atts=uploadUI.payload();if(!text&&!atts.length)return;if(uploadUI.files.some(f=>f.uploading)){window.alert('文件還在上傳中，請稍候再發送');return;}if(!chatGate.busy){runChatTurn(text,atts);return;}if(chatGate.judging)return;/* 當前回覆尚未結束：子 Agent 判定是否打斷 */chatGate.judging=true;const oldPh=$('#prompt').placeholder;$('#prompt').placeholder='判斷要不要打斷…';let verdict=null;try{verdict=await judgeInterrupt(text)}finally{chatGate.judging=false;$('#prompt').placeholder=oldPh}if(verdict&&verdict.interrupt){if(verdict.reason)console.info('中斷判斷:',verdict.reason);try{chatGate.abort&&chatGate.abort.abort()}catch(e){}const t0=Date.now();while(chatGate.busy&&Date.now()-t0<6000){await new Promise(r=>setTimeout(r,80))}if(verdict.merge&&verdict.prev_question){/* 補充說明：把原問題和新消息合併成一個請求，氣泡仍只顯示主人剛打的字 */runChatTurn(text,atts,{mergeWith:verdict.prev_question,postAction:'drop_prev',prevQuestion:''})}else{runChatTurn(text,atts,{postAction:verdict.post_action,prevQuestion:verdict.prev_question})}}else if(verdict&&verdict.post_action==='decline_switch'){/* 暫不換話題：不寫死台詞，讓正在回答的 Aize 本人先拒絕、再繼續 */try{chatGate.abort&&chatGate.abort.abort()}catch(e){}const t0=Date.now();while(chatGate.busy&&Date.now()-t0<6000){await new Promise(r=>setTimeout(r,80))}const hint=`你剛才正在回答主人的問題：「${(verdict.prev_question||'').slice(0,200)}」，已經說出：「${(verdict.partial||'').slice(-400)}」。\n主人剛剛插話：「${text}」，想換到新話題。\n你現在不想換話題。請分兩步回覆：先像真人一樣自然地拒絕主人（可以撒嬌、可以說先把手上這件事弄完，不要用固定台詞，也不要提「系統」「判定」），然後接著把剛才的回答說完，不要重複已經說過的內容，也不要回答插話裡的新問題。`;runChatTurn(text,atts,{hideUser:true,systemHint:hint})}else{/* 不中斷也不拒答：先把主人這句按時間顯示出來，排隊等 Aize 回覆 */addMessage(atts.length?((text?text+'\n':'')+atts.map(a=>`📎 ${a.name}`).join('\n')):text,'user');chatGate.queue.push({text,atts,shown:true});$('#prompt').value='';uploadUI.clear();flushPending()}};
$('#settings-form').onsubmit=async event=>{event.preventDefault();const values={};for(const field of $('#settings-form').elements){if(!field.name)continue;values[field.name]=field.type==='checkbox'?field.checked:field.value}try{const response=await fetch('/api/settings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)});const data=await response.json();if(!response.ok)throw Error(data.error?.message||'保存失败');Object.assign(state.settings,values);applyUiPrefs();applyUiLanguage();$('#settings-notice').textContent=_t(data.message||'已保存');setTimeout(()=>$('#settings-notice').textContent='',1800)}catch(error){$('#settings-notice').textContent=`保存失败：${error.message}`}};
$('#prompt').onkeydown=event=>{if(event.key==='Enter'&&event.ctrlKey)$('#chat-form').requestSubmit()};loadSettings().catch(error=>{$('#settings-notice').textContent=`${_t('读取失败')}：${error.message}`});checkHealth();refreshStatus();setInterval(refreshStatus,3000);loadChatHistory();

/* ====================== 語音對話（STT + 流式 TTS） ====================== */
const voice={
  on:false, cap:null, recognition:null, wantStop:false,
  speakBuf:'', inCode:false, queue:[], pumping:false, current:null, urls:[],
  micPaused:false, awaitingDrain:false, echoGuard:false, recentSpoken:'', _barged:false,
  supported:('SpeechRecognition' in window)||('webkitSpeechRecognition' in window),
  lang(){return (state.settings&&state.settings.language)==='English'?'en-US':'zh-TW';},
  /* 是否應該出聲：麥克風對話模式，或本設備對應的播放開關（手機端/桌面端分開設置） */
  speakActive(){return this.on||!!(state.settings&&(isMobileDevice?state.settings.tts_mobile_enabled:state.settings.tts_desktop_enabled));},
  /* ---- 對話流鉤子 ---- */
  resetTurn(){this.speakBuf='';this.inCode=false;this.awaitingDrain=false;this.echoGuard=false;this.recentSpoken='';this._barged=false;this._abortPlayback();this.queue=[];document.body.classList.remove('aize-speaking');},
  /* AI 回合開始：清空舊播放；語音模式下麥克風保持收音，用回聲過濾支持主人中途打斷 */
  beginTurn(){this.resetTurn();this.echoGuard=!!this.on;if(this.on)this.resumeMic();},
  /* AI 回合結束（出錯/無內容）：清理並恢復聽覺 */
  endTurn(){this.resetTurn();this.resumeMic();},
  cancel(){this.endTurn();},
  pauseMic(){
    if(!this.on||this.micPaused)return;
    this.micPaused=true;
    try{this.recognition&&this.recognition.stop();}catch(e){}
  },
  resumeMic(){
    if(!this.on||!this.micPaused)return;
    this.micPaused=false;
    const r=this.recognition;
    if(r){try{r.start();}catch(e){/* onend 裡也會兜底重啟 */}}
  },
  _onSpeakingDone(){
    // 所有句子播完（或沒有可播內容）後，恢復麥克風聽下一句，並顯回 Skill 執行框
    document.body.classList.remove('aize-speaking');
    if(this.awaitingDrain){
      this.awaitingDrain=false;this.resumeMic();
      /* 延遲退出回聲保護：等最後一段播放的殘留識別結果先被過濾掉 */
      setTimeout(()=>{if(!chatGate.busy){this.echoGuard=false;this.recentSpoken='';this._barged=false;}},800);
    }
  },
  feed(chunk){
    if(!this.speakActive()||!chunk)return;
    // 追蹤 ``` 代碼塊，代碼內容不朗讀
    const parts=String(chunk).split('```');
    for(let i=0;i<parts.length;i++){
      if(i>0)this.inCode=!this.inCode;
      if(!this.inCode)this.speakBuf+=parts[i];
    }
    this._extract(false);
  },
  flush(){
    if(!this.speakActive())return;
    this._extract(true);
    this.awaitingDrain=true;
    // 沒有任何待播/播放中的句子時直接解鎖；仍在播放則等 pump 收尾
    if(!this.queue.length&&!this.pumping)this._onSpeakingDone();
  },
  _extract(last){
    // 按句末標點切分；過長片段再按逗號切
    const enders=/[。！？!?；;\n]/;
    while(true){
      const m=this.speakBuf.match(/[。！？!?；;\n]/);
      if(!m)break;
      const idx=m.index;
      const sentence=this.speakBuf.slice(0,idx+1);
      this.speakBuf=this.speakBuf.slice(idx+1);
      this._splitLong(sentence).forEach(s=>this._enqueue(s));
    }
    if(last){
      this._splitLong(this.speakBuf).forEach(s=>this._enqueue(s));
      this.speakBuf='';
    }else if(this.speakBuf.length>80){
      const m=this.speakBuf.match(/[，、,]/g);
      if(m&&m.length){
        const cut=this.speakBuf.lastIndexOf(m[m.length-1]);
        if(cut>20){const seg=this.speakBuf.slice(0,cut+1);this.speakBuf=this.speakBuf.slice(cut+1);this._splitLong(seg).forEach(s=>this._enqueue(s));}
      }
    }
  },
  _splitLong(text){
    const out=[];
    const pieces=text.split(/([，、,])/);
    let cur='';
    for(const p of pieces){
      cur+=p;
      if(/[，、,]$/.test(cur)&&cur.length>=30){out.push(cur);cur='';}
    }
    if(cur.trim())out.push(cur);
    return out;
  },
  _clean(text){
    return text
      .replace(/```[\s\S]*?```/g,' ')
      .replace(/`([^`]*)`/g,'$1')
      .replace(/!\[[^\]]*\]\([^)]*\)/g,' ')
      .replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
      .replace(/https?:\/\/\S+/g,' ')
      .replace(/^#{1,6}\s*/gm,'')
      .replace(/[*_~>｜|]/g,'')
      .replace(/\s+/g,' ')
      .trim();
  },
  _enqueue(raw){
    const text=this._clean(raw);
    if(text.length<2)return;
    if(!/[A-Za-z\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(text))return;
    /* 記住自己正在說的話，用來判斷收音是不是自己的回聲 */
    this.recentSpoken=(this.recentSpoken+text).slice(-400);
    this.queue.push(text);
    this._pump();
  },
  /* 判斷聽到的內容是否只是 Aize 自己的聲音（TTS 被麥克風收回來） */
  _isEcho(text){
    const clean=s=>String(s||'').replace(/[\s，。！？、,.!?~～…]/g,'');
    const heard=clean(text),said=clean(this.recentSpoken);
    if(!heard)return true;
    if(!said)return false;
    if(said.includes(heard))return true;
    for(let i=0;i+4<=heard.length;i++)if(said.includes(heard.slice(i,i+4)))return true;
    const pool=new Set(said.split(''));
    let hit=0;for(const ch of heard)if(pool.has(ch))hit++;
    return hit/heard.length>=0.6;
  },
  /* 語音打斷：停掉播放與當前回覆，把主人這句話當新一輪輸入送出去 */
  _bargeIn(text){
    /* 保持 echoGuard 直到新回合開始，避免殘留回聲被當成新發言重複提交 */
    this._barged=true;
    this._abortPlayback();this.queue=[];this.speakBuf='';this.recentSpoken='';
    document.body.classList.remove('aize-speaking');
    const box=$('#prompt');if(box)box.value=text;
    $('#chat-form').requestSubmit();
  },
  async _pump(){
    if(this.pumping)return;
    this.pumping=true;
    try{
      while(this.queue.length){
        const text=this.queue.shift();
        if(!this.speakActive())break;
        try{await this._synthAndPlay(text);}catch(e){console.warn('[voice] tts skip',e);}
      }
    }finally{
      this.pumping=false;
      this._onSpeakingDone();
    }
  },
  _synthAndPlay(text){
    return new Promise(async (resolve)=>{
      let audio=null,url='';
      const ctrl=new AbortController();this._ctrl=ctrl;
      let timer=setTimeout(()=>{try{audio&&audio.pause();}catch(_){}try{ctrl.abort();}catch(_){}resolve();},60000);
      const finish=()=>{clearTimeout(timer);if(url)URL.revokeObjectURL(url);if(this._ctrl===ctrl)this._ctrl=null;resolve();};
      try{
        const resp=await fetch('/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text}),signal:ctrl.signal});
        if(!resp.ok){console.warn('[voice] tts HTTP',resp.status);finish();return;}
        const blob=await resp.blob();
        if(!this.speakActive()){finish();return;}
        url=URL.createObjectURL(blob);this.urls.push(url);
        audio=new Audio(url);this.current=audio;
        audio.onended=finish;audio.onerror=finish;
        try{
          await audio.play();
        }catch(err){
          if(err&&err.name==='NotAllowedError'){
            // 瀏覽器自動播放策略：頁面刷新後沒有用戶手勢會被拒，等手勢後重試一次
            await this._waitForUnlock();
            if(!this.on||this.current!==audio){finish();return;}
            try{await audio.play();}catch(e2){console.warn('[voice] 播放仍被拒絕',e2&&e2.name);}
          }else{console.warn('[voice] 播放失敗',err&&err.name);}
          finish();
        }
      }catch(e){finish();}
    });
  },
  /* 等待首次用戶手勢以解鎖音頻播放（Edge/Chrome 自動播放策略） */
  _waitForUnlock(){
    if(!this._unlockPromise){
      this._unlockPromise=new Promise((res)=>{
        const done=()=>{document.removeEventListener('pointerdown',done,true);document.removeEventListener('keydown',done,true);this._unlockPromise=null;res();};
        document.addEventListener('pointerdown',done,true);
        document.addEventListener('keydown',done,true);
        console.warn('[voice] 瀏覽器阻擋了聲音播放：點擊頁面任意位置即可啟用');
      });
    }
    return this._unlockPromise;
  },
  _abortPlayback(){
    this.queue=[];
    if(this._ctrl){try{this._ctrl.abort();}catch(_){}this._ctrl=null;}
    if(this.current){try{this.current.pause();}catch(_){}this.current=null;}
    this.urls.forEach(u=>{try{URL.revokeObjectURL(u);}catch(_){}});
    this.urls=[];
  },
  /* ---- 開關 ---- */
  async toggle(){
    if(this.on){this.off();return;}
    if(!this.supported){window.alert('當前瀏覽器不支援語音識別，請使用 Edge 或 Chrome 開啟網頁面板。');return;}
    if(this.cap===null){
      try{this.cap=await (await fetch('/api/voice/capabilities')).json();}catch(e){this.cap={};}
    }
    if(this.cap&&this.cap.tts_available===false){
      window.alert('伺服器尚未安裝 TTS 引擎，AI 回覆將不會朗讀，語音輸入仍可使用。');
    }
    this.on=true;this.micPaused=false;this.awaitingDrain=false;this._updateUI();this._startRecognition();
  },
  off(){
    this.on=false;this.wantStop=true;this.micPaused=false;
    try{this.recognition&&this.recognition.stop();}catch(e){}
    this._abortPlayback();this.speakBuf='';
    this._updateUI();
  },
  _updateUI(){
    const btn=$('#voice-toggle');
    btn.classList.toggle('on',this.on);
    btn.title=this.on?'語音對話開啟中，點擊關閉':'開啟語音對話（語音提問 + AI 語音回覆）';
  },
  _startRecognition(){
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    const r=new SR();
    r.lang=this.lang();r.continuous=true;r.interimResults=true;
    let finals='';
    this.wantStop=false;
    r.onresult=e=>{
      // AI 思考/播報期間麥克風保持收音：拾到自己的聲音就丟棄，拾到主人說話則立即打斷
      if(this.micPaused)return;
      let interim='';
      for(let i=e.resultIndex;i<e.results.length;i++){
        const res=e.results[i];
        if(res.isFinal)finals+=res[0].transcript.trim()+' ';
        else interim+=res[0].transcript;
      }
      if(this.echoGuard){
        if(this._barged)return;
        const heard=finals.trim();finals='';
        if(heard&&!this._isEcho(heard))this._bargeIn(heard);
        return;
      }
      $('#prompt').value=(finals+interim).trim();
      if(finals.trim()){
        const spoken=finals.trim();finals='';
        $('#prompt').value='';
        this._sendSpoken(spoken);
      }
    };
    r.onerror=e=>{
      if(e.error==='not-allowed'||e.error==='service-not-allowed'){window.alert('無法使用麥克風，請在瀏覽器權限中允許麥克風存取。');this.off();}
      else if(e.error==='audio-capture'){window.alert('未偵測到麥克風設備。');this.off();}
      // no-speech / aborted / network 短暫錯誤交由 onend 自動重啟
    };
    r.onend=()=>{
      // Chrome 連續識別會在靜音後自動結束；語音模式開啟時自動重開
      if(!this.on||this.wantStop||this.micPaused)return;
      const restart=()=>{if(this.on&&!this.wantStop){try{r.start();}catch(_){}}};
      try{r.start();}catch(e){setTimeout(restart,600);}
    };
    this.recognition=r;
    try{r.start();}catch(e){console.warn('[voice] start failed',e);}
  },
  _sendSpoken(text){
    text=(text||'').trim();
    if(!text)return;
    // 直接復用表單提交流程（氣泡渲染、清空、請求都由 onsubmit 處理）
    $('#prompt').value=text;
    $('#chat-form').requestSubmit();
  }
};
$('#voice-toggle').addEventListener('click',()=>voice.toggle());

/* ====================== 聊天附件上傳 ====================== */
const uploadUI={
  files:[],
  bar:$('#attach-bar'),input:$('#file-input'),btn:$('#upload-toggle'),
  init(){
    this.btn.addEventListener('click',()=>this.input.click());
    this.input.addEventListener('change',()=>this.onSelect(Array.from(this.input.files)));
  },
  async onSelect(files){
    if(!files.length)return;
    const toUpload=[];
    for(const f of files){
      // 附件大小不限
      const item={name:f.name,file:f,isImage:f.type.startsWith('image/')||/\.(png|jpe?g|gif|webp|bmp)$/i.test(f.name)};
      toUpload.push(item);this.files.push(item);
    }
    this.render();
    for(const item of toUpload)await this.doUpload(item);
  },
  async doUpload(item){
    const fd=new FormData();fd.append('file',item.file,item.name);
    item.uploading=true;this.render();
    try{
      const resp=await fetch('/api/upload',{method:'POST',body:fd});
      const data=await resp.json();
      if(!resp.ok||!data.files||!data.files[0])throw Error(data.error?.message||'上傳失敗');
      Object.assign(item,data.files[0]);delete item.file;delete item.uploading;
    }catch(e){
      item.error=e.message;delete item.file;delete item.uploading;
      window.alert(`「${item.name}」上傳失敗：${e.message}`);
      this.files=this.files.filter(x=>x!==item);
    }
    this.render();
  },
  remove(item){
    this.files=this.files.filter(x=>x!==item);this.render();
  },
  clear(){this.files=[];this.render();},
  render(){
    this.bar.innerHTML='';
    if(!this.files.length){this.bar.classList.remove('has-items');return;}
    this.bar.classList.add('has-items');
    for(const f of this.files){
      const chip=document.createElement('div');chip.className='attach-chip'+(f.uploading?' uploading':'');
      if(f.isImage&&f.file){
        const img=document.createElement('img');img.src=URL.createObjectURL(f.file);chip.appendChild(img);
      }
      const n=document.createElement('span');n.className='attach-name';n.textContent=f.name;chip.appendChild(n);
      const del=document.createElement('button');del.className='attach-remove';del.textContent='×';
      del.addEventListener('click',()=>this.remove(f));chip.appendChild(del);
      this.bar.appendChild(chip);
    }
  },
  payload(){
    return this.files.filter(f=>f.path).map(f=>({name:f.name,path:f.path,mime:f.mime||'',is_image:f.isImage}));
  }
};uploadUI.init();

/* ====================== 发送聊天：附件 ====================== */
// 聊天提交與中斷判斷在上方 runChatTurn / $('#chat-form').onsubmit 內，attachments 隨請求一起送出

/* ====================== Aize 主动看摄像头：取景并回传 ====================== */
const cameraLook={
  busy:false,
  async capture(req){
    const id=(req&&req.id)||'';
    const report=payload=>fetch('/api/camera/frame',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({id},payload))}).catch(()=>{});
    if(this.busy){ await report({error:'攝像頭正被另一次取景佔用'}); return; }
    this.busy=true;
    try{
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw Error('当前瀏覽器不支援攝像頭');
      const stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720}},audio:false});
      try{
        const video=document.createElement('video');
        video.muted=true;video.playsInline=true;video.srcObject=stream;
        await video.play();
        await new Promise(r=>setTimeout(r,350)); // 等自動曝光穩定
        const w=video.videoWidth||640,h=video.videoHeight||480;
        const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
        canvas.getContext('2d').drawImage(video,0,0,w,h);
        await report({image:canvas.toDataURL('image/jpeg',0.85)});
      }finally{
        stream.getTracks().forEach(t=>{try{t.stop()}catch(_){}});
      }
    }catch(e){
      await report({error:String((e&&e.message)||e)});
    }finally{
      this.busy=false;
    }
  }
};

/* ====================== GAN 面板：閒置思考實時事件流 ====================== */
const thoughtFeed={
  labels:{gan_decision:'GAN 決策',gan_topic:'議題',gan_argument:'正方論點',gan_counter_argument:'反方論點',gan_synthesis:'綜合結論',solve_mode:'Solve 模式',skill:'Skill',gan:'閒置思考',social:'社交',internal:'思考',web_search:'聯網搜索',error:'錯誤'},
  seen:new Set(),  // 內容去重：記憶歷史與 SSE 補發可能重疊
  panel:null,
  init(){
    this.panel=$('#thought-output');
    // 1) 先渲染記憶中的思考歷史（重新整理頁面也有內容）
    fetch('/api/status').then(r=>r.json()).then(data=>{
      (data.thoughts||[]).forEach(item=>this.append({thought_type:item.type||'internal',content:item.content||'',time:item.time||''},true));
      const skillLog=$('#skill-output');
      if(skillLog&&(data.decisions||[]).length){
        skillLog.textContent=data.decisions.map(item=>`[${item.time||''}] ${item.decision||''} ${item.reason||''}`).join('\n');
      }
    }).catch(()=>{});
    // 2) 訂閱 SSE：閒置引擎/對話中的思考事件即時追加
    this.connect();
  },
  connect(){
    const es=new EventSource('/api/events');
    es.onmessage=e=>{
      try{
        const d=JSON.parse(e.data);
        if(d.type==='thought'||d.type==='error'){
          this.append({thought_type:d.thought_type||'',content:d.content||'',time:d.time||''});
        }else if(d.type==='autonomous'){
          this.append({thought_type:'social',content:d.content||'',time:d.time||''});
          // fix4：Aize 主動找用戶說話 → 直接 PO 到聊天區（assistant 氣泡）
          if(d.content){addMessage(d.content,'assistant');live2dWidget.onSpeakStart();live2dWidget.onReply(d.content);}
        }else if(d.type==='camera_request'){
          this.append({thought_type:'skill',content:'Aize 想看一眼攝像頭，正在取景…',time:d.time||''});
          cameraLook.capture(d);
        }
      }catch(_){/* 忽略無法解析的幀（含 ping） */}
    };
    es.onerror=()=>{/* 斷線時探測是否因登錄過期，是則自動刷新 */fetch('/api/settings').catch(()=>{});};
  },
  append(item,isHistory){
    if(!this.panel||!item.content)return;
    const key=item.content;
    if(this.seen.has(key))return;
    this.seen.add(key);
    const placeholder=this.panel.querySelector('.t-internal');
    if(placeholder&&placeholder.textContent==='等待思考事件...')placeholder.remove();
    const nearBottom=this.panel.scrollHeight-this.panel.scrollTop-this.panel.clientHeight<80;
    const line=document.createElement('div');
    const t=item.thought_type||'internal';
    line.className='thought-line '+(t?'t-'+t:'');
    line.dataset.label=this.labels[t]||'思考';
    if(item.time)line.title=item.time;
    line.textContent=String(item.content).replace(/^\[[^\]]+\]\s*/,'');
    this.panel.appendChild(line);
    // 歷史批次不強行滾動；實時事件僅在用戶位於底部時自動貼底
    if(!isHistory&&nearBottom)this.panel.scrollTop=this.panel.scrollHeight;
  }
};
thoughtFeed.init();

/* ====================== 設置頁：技能管理 ====================== */
const skillsAdmin={
  skills:[],
  async list(){
    const box=$('#skills-list');
    if(box)box.innerHTML='<div class="muted">技能列表載入中…首次打開需掃描全部技能，可能要等十幾秒，請稍候。</div>';
    try{
      const resp=await fetch('/api/skills');
      if(!resp.ok)throw Error('HTTP '+resp.status);
      const data=await resp.json();
      this.skills=data.skills||[];
      this.render();
    }catch(e){
      console.warn('[skills] list failed',e);
      if(box)box.innerHTML='<div class="muted">技能列表加載失敗：'+String(e.message||e)+'　<button type="button" class="mini-btn" id="skills-retry">重試</button></div>';
      const btn=$('#skills-retry');if(btn)btn.onclick=()=>this.list();
    }
  },
  async reload(){
    const box=$('#skills-list');
    if(box)box.innerHTML='<div class="muted">正在重新掃描技能目錄…</div>';
    try{
      const resp=await fetch('/api/skills/reload',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
      const data=await resp.json().catch(()=>({}));
      if(!resp.ok){
        const err=data.error;
        const msg=(err&&typeof err==='object')?(err.message||JSON.stringify(err)):err;
        throw Error(msg||('HTTP '+resp.status));
      }
      this.skills=data.skills||[];
      this.render();
    }catch(e){
      console.warn('[skills] reload failed',e);
      if(box)box.innerHTML='<div class="muted">重新掃描失敗：'+String(e.message||e)+'　<button type="button" class="mini-btn" id="skills-reload-retry">重試</button></div>';
      const btn=$('#skills-reload-retry');if(btn)btn.onclick=()=>this.reload();
    }
  },
  render(){
    const box=$('#skills-list');
    if(!box)return;
    box.innerHTML='';
    const bar=document.createElement('div');
    bar.style.marginBottom='8px';
    const rescan=document.createElement('button');
    rescan.type='button';rescan.className='mini-btn';rescan.textContent='重新掃描技能';
    rescan.onclick=()=>this.reload();
    bar.appendChild(rescan);
    box.appendChild(bar);
    if(!this.skills.length){
      const empty=document.createElement('div');
      empty.className='muted';empty.textContent='未發現任何技能。';
      box.appendChild(empty);
      return;
    }
    this.skills.forEach(skill=>{
      const row=document.createElement('div');
      row.className='skill-item';
      const cb=document.createElement('input');
      cb.type='checkbox';cb.checked=!!skill.enabled;
      /* 系統內置技能常駐啟用：開關禁用，避免被誤關或刪除 */
      if(skill.builtin){cb.checked=true;cb.disabled=true;cb.title='系統內置技能，無法關閉或刪除';}
      else{cb.title=skill.enabled?'點擊停用':'點擊啟用';cb.onchange=()=>this.toggle(skill.name,cb.checked,cb);}
      const meta=document.createElement('div');
      meta.className='skill-meta';
      const name=document.createElement('div');
      name.className='skill-name';
      name.textContent=skill.name+(skill.executable?'':'（僅說明）')+(skill.builtin?'（內置）':'');
      const desc=document.createElement('div');
      desc.className='skill-desc muted';
      desc.textContent=skill.description||'—';
      meta.appendChild(name);meta.appendChild(desc);
      row.appendChild(meta);row.appendChild(cb);
      box.appendChild(row);
      // 有獨立配置界面的技能：加「配置」按鈕，展開內嵌 iframe
      if(skill.has_config_ui){
        const btn=document.createElement('button');
        btn.type='button';btn.className='mini-btn skill-cfg-toggle';btn.textContent='配置';
        const panel=document.createElement('div');
        panel.className='skill-cfg-panel';panel.style.display='none';
        btn.onclick=()=>{
          const open=panel.style.display!=='none';
          if(open){panel.style.display='none';btn.textContent='配置';return;}
          if(!panel.dataset.loaded){
            const frame=document.createElement('iframe');
            frame.className='skill-cfg-frame';
            frame.src='/api/skills/'+encodeURIComponent(skill.name)+'/config_ui';
            frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups');
            panel.appendChild(frame);
            panel.dataset.loaded='1';
          }
          panel.style.display='block';btn.textContent='收起';
        };
        row.appendChild(btn);
        box.appendChild(panel);
      }
    });
  },
  async toggle(name,enabled,cb){
    const old=!enabled;
    try{
      const resp=await fetch('/api/skills/toggle',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,enabled})});
      const data=await resp.json();
      if(!resp.ok)throw Error(data.error?.message||'切換失敗');
      this.skills=data.skills||this.skills;
      this.render();
    }catch(e){
      cb.checked=old;
      window.alert(`技能切換失敗：${e.message}`);
    }
  },
  /* ---------- Misskey 配置已移入技能折疊面板（skills/misskey-bot/config_ui.html） ---------- */
  loaded:false,
  init(){
    // 後端首次構造技能管理器需導入全部技能模塊（十幾秒），改為首次打開
    // 「技能管理」分頁時才加載，避免拖慢網頁啟動
    $$('.settings-tab').forEach(tab=>{
      if(tab.dataset.section!=='skills')return;
      tab.addEventListener('click',()=>{
        if(this.loaded)return;
        this.loaded=true;
        this.list().catch(e=>{
          this.loaded=false;
          const box=$('#skills-list');
          if(box)box.innerHTML=`<div class="muted">技能列表讀取失敗：${e.message}</div>`;
        });
      });
    });
  }
};
/* ---------- 提示詞編輯 ---------- */
const promptAdmin={
  loaded:false,
  async load(){
    const editor=$('#prompt-editor'),notice=$('#prompt-notice');
    if(!editor)return;
    if(notice)notice.textContent='讀取中…';
    try{
      const resp=await fetch('/api/prompt');
      const data=await resp.json().catch(()=>({}));
      if(!resp.ok||data.ok===false)throw new Error(data.error||`HTTP ${resp.status}`);
      editor.value=data.content||'';
      if($('#prompt-path'))$('#prompt-path').textContent=data.path?`文件：${data.path}`:'';
      if(notice)notice.textContent='';
    }catch(e){
      if(notice)notice.textContent=`讀取失敗：${e.message}`;
    }
  },
  init(){
    const tab=$('.settings-tab[data-section="prompt"]');
    if(tab)tab.addEventListener('click',()=>{
      if(this.loaded)return;
      this.loaded=true;
      this.load();
    });
    const btn=$('#prompt-save');
    if(btn)btn.addEventListener('click',async()=>{
      const editor=$('#prompt-editor'),notice=$('#prompt-notice');
      if(!editor)return;
      btn.disabled=true;
      if(notice)notice.textContent='保存中…';
      try{
        const resp=await fetch('/api/prompt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({content:editor.value})});
        const data=await resp.json().catch(()=>({}));
        if(!resp.ok||data.ok===false)throw new Error(data.error||`HTTP ${resp.status}`);
        if(notice)notice.textContent='已保存，下一句回覆即生效';
      }catch(e){
        if(notice)notice.textContent=`保存失敗：${e.message}`;
      }finally{
        btn.disabled=false;
      }
    });
  }
};
/* ---------- 因果規則表編輯 ---------- */
const causalRulesAdmin={
  rules:[],loaded:false,
  async load(){
    const notice=$('#causal-rules-notice');
    if(notice)notice.textContent='規則表讀取中…';
    try{
      const resp=await fetch('/api/causal-rules');
      const data=await resp.json().catch(()=>({}));
      if(!resp.ok||data.ok===false)throw new Error(data.error||`HTTP ${resp.status}`);
      this.rules=Array.isArray(data.rules)?data.rules:[];
      this.render(data.stats);
      if(notice)notice.textContent='';
    }catch(e){
      this.loaded=false;
      if(notice)notice.textContent=`規則表讀取失敗：${e.message}`;
    }
  },
  render(stats){
    const list=$('#causal-rules-list');
    if(!list)return;
    const s=stats||{};
    const total=s.total===undefined?this.rules.length:s.total;
    const enabled=s.enabled===undefined?this.rules.filter(r=>r.enabled!==false).length:s.enabled;
    $('#causal-rules-stats').textContent=`共 ${total} 條 · 啟用 ${enabled} 條 · 原則 ${s.mandatory||0} 條 · 總命中 ${s.total_hits||0} 次`;
    list.innerHTML='';
    if(!this.rules.length){list.innerHTML='<div class="muted">還沒有規則，點擊「新增規則」創建。</div>';return;}
    this.rules.forEach((rule,index)=>{
      const card=document.createElement('div');card.className='causal-rule-item';
      const head=document.createElement('div');head.className='causal-rule-head';
      const title=document.createElement('strong');title.textContent=rule.id?`規則 ${index+1}`:'新規則';
      if(rule.mandatory){
        const badge=document.createElement('span');badge.className='causal-rule-badge';badge.textContent='原則性規則';
        title.appendChild(badge);
      }
      const meta=document.createElement('span');meta.className='muted';
      meta.textContent=rule.id?`命中 ${rule.hits||0} 次 · 置信度 ${Number(rule.confidence||0).toFixed(2)}`:'尚未保存';
      head.appendChild(title);head.appendChild(meta);card.appendChild(head);
      const text=document.createElement('textarea');text.className='causal-rule-text';text.spellcheck=false;
      text.placeholder='因为<原因>，所以你要<结果和行动>';text.value=rule.text||'';
      text.setAttribute('aria-label','因果規則內容');card.appendChild(text);
      const checks=document.createElement('div');checks.className='checks causal-rule-checks';
      const makeToggle=(label,value)=>{
        const row=document.createElement('label');const caption=document.createElement('span');caption.textContent=label;
        const input=document.createElement('input');input.type='checkbox';input.checked=!!value;
        row.appendChild(caption);row.appendChild(input);checks.appendChild(row);return input;
      };
      const enabledBox=makeToggle(rule.mandatory?'強制命中（原則性規則，不可停用）':'啟用此規則',rule.mandatory?true:rule.enabled!==false);
      enabledBox.disabled=!!rule.mandatory;
      const optionalBox=makeToggle(rule.mandatory?'原則性規則（不可改為可選）':'可選引導（不強制執行）',!!rule.optional);
      optionalBox.disabled=!!rule.mandatory;
      card.appendChild(checks);
      const actions=document.createElement('div');actions.className='causal-rule-actions';
      const source=document.createElement('span');source.className='muted';
      source.textContent=rule.source==='core'?'內置規則':(rule.source==='dashboard'?'Dashboard 編輯':'自主學習');
      const btnGroup=document.createElement('div');btnGroup.className='causal-rule-btns';
      if(!rule.mandatory){
        const del=document.createElement('button');del.type='button';del.className='mini-btn danger';
        del.textContent=rule.id?'刪除規則':'丟棄';
        del.onclick=()=>this.remove(rule,card);
        btnGroup.appendChild(del);
      }
      const save=document.createElement('button');save.type='button';save.className='mini-btn';save.textContent=rule.id?'保存規則':'保存新規則';
      save.onclick=()=>this.save(rule,card);
      btnGroup.appendChild(save);
      if(rule.id&&!rule.mandatory)enabledBox.onchange=()=>this.save(rule,card);
      actions.appendChild(source);actions.appendChild(btnGroup);card.appendChild(actions);list.appendChild(card);
    });
  },
  async remove(rule,card){
    if(!rule.id){
      this.rules=this.rules.filter(item=>item!==rule);
      this.render();
      return;
    }
    if(!await confirmDialog(`這條規則會被永久刪除，確定嗎？\n${rule.text}`,{title:'刪除規則',confirmText:'刪除'}))return;
    const notice=$('#causal-rules-notice');
    const controls=card.querySelectorAll('button,input,textarea');controls.forEach(el=>el.disabled=true);
    if(notice)notice.textContent='規則刪除中…';
    try{
      const resp=await fetch('/api/causal-rules',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:rule.id,delete:true})});
      const data=await resp.json().catch(()=>({}));
      if(!resp.ok||data.ok===false)throw new Error(data.error||`HTTP ${resp.status}`);
      this.rules=Array.isArray(data.rules)?data.rules:this.rules;
      this.render(data.stats);
      if(notice)notice.textContent='規則已刪除，後續對話立即生效';
    }catch(e){
      controls.forEach(el=>el.disabled=false);
      card.querySelectorAll('.causal-rule-checks input').forEach(el=>el.disabled=!!rule.mandatory);
      if(notice)notice.textContent=`刪除失敗：${e.message}`;
    }
  },
  async save(rule,card){
    const notice=$('#causal-rules-notice');
    const payload={
      text:card.querySelector('.causal-rule-text').value.trim(),
      optional:card.querySelectorAll('.causal-rule-checks input')[1].checked,
      enabled:card.querySelectorAll('.causal-rule-checks input')[0].checked,
    };
    if(rule.id)payload.id=rule.id;
    const controls=card.querySelectorAll('button,input,textarea');controls.forEach(el=>el.disabled=true);
    if(notice)notice.textContent='規則保存中…';
    try{
      const resp=await fetch('/api/causal-rules',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const data=await resp.json().catch(()=>({}));
      if(!resp.ok||data.ok===false)throw new Error(data.error||`HTTP ${resp.status}`);
      this.rules=Array.isArray(data.rules)?data.rules:this.rules;
      this.render(data.stats);
      if(notice)notice.textContent=data.duplicate?'相同規則已存在，已保留原條目':'已保存，後續對話立即生效';
    }catch(e){
      controls.forEach(el=>el.disabled=false);
      card.querySelectorAll('.causal-rule-checks input').forEach(el=>el.disabled=!!rule.mandatory);
      card.querySelectorAll('.causal-rule-checks input')[0].checked=rule.mandatory?true:rule.enabled!==false;
      if(notice)notice.textContent=`保存失敗：${e.message}`;
    }
  },
  init(){
    const tab=$('.settings-tab[data-section="prompt"]');
    if(tab)tab.addEventListener('click',()=>{if(this.loaded)return;this.loaded=true;this.load();});
    const add=$('#causal-rule-add');
    if(add)add.addEventListener('click',()=>{
      this.rules.push({id:'',text:'',keywords:[],optional:false,enabled:true,source:'dashboard'});
      this.render();
      const editor=$('#causal-rules-list .causal-rule-item:last-child textarea');
      if(editor){editor.focus();editor.scrollIntoView({block:'center'});}
    });
  }
};
/* ---------- 聲紋識別（誰在說話） ---------- */
const speakerAdmin={
  status:null,
  async refresh(){
    const box=$('#speaker-status');
    if(!box)return;
    try{
      const data=await (await fetch('/api/speaker/status')).json();
      this.status=data;
      const parts=[];
      parts.push(data.available?'引擎可用':'引擎不可用'+(data.error?`（${data.error}）`:''));
      parts.push(data.running?'即時識別中':'未開啟');
      if(data.current&&data.current.name)parts.push(`現在：${data.current.name}`);
      box.textContent=parts.join(' · ');
      const toggle=$('#speaker-toggle');
      if(toggle){
        toggle.textContent=data.running?'停止即時識別':'開啟即時識別';
        toggle.disabled=!data.available||!(data.speakers||[]).length;
      }
      const list=$('#speaker-list');
      if(list){
        list.innerHTML='';
        const names=data.speakers||[];
        if(!names.length)list.textContent='尚未登記任何聲音';
        names.forEach(name=>{
          const chip=document.createElement('span');chip.className='speaker-chip';chip.textContent=name;
          const del=document.createElement('button');del.type='button';del.className='mini-btn';del.textContent='×';
          del.title='刪除這個聲紋';
          del.onclick=async()=>{
            try{await fetch('/api/speaker/remove',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})});}catch(e){}
            this.refresh();
          };
          chip.appendChild(del);list.appendChild(chip);
        });
      }
    }catch(e){
      box.textContent='聲紋狀態讀取失敗：'+String((e&&e.message)||e);
    }
  },
  async enroll(){
    const name=($('#speaker-name').value||'').trim();
    if(!name){window.alert('先填一個名字，例如「主人」');return;}
    const seconds=parseInt($('#speaker-seconds').value||'6',10)||6;
    const btn=$('#speaker-enroll'),old=btn.textContent;
    btn.disabled=true;btn.textContent=`錄音中（${seconds}s），請說話…`;
    try{
      const resp=await fetch('/api/speaker/enroll',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,seconds})});
      const data=await resp.json().catch(()=>({}));
      if(!data.ok)window.alert('登記失敗：'+(data.error||`HTTP ${resp.status}`));
    }catch(e){
      window.alert('登記失敗：'+((e&&e.message)||e));
    }finally{
      btn.disabled=false;btn.textContent=old;
      this.refresh();
    }
  },
  async toggle(){
    const running=!!(this.status&&this.status.running);
    try{await fetch(running?'/api/speaker/stop':'/api/speaker/start',{method:'POST'});}catch(e){}
    this.refresh();
  },
  init(){
    const enroll=$('#speaker-enroll');
    if(!enroll)return;
    enroll.onclick=()=>this.enroll();
    const toggle=$('#speaker-toggle');
    if(toggle)toggle.onclick=()=>this.toggle();
    this.refresh();
    // 只在設置頁可見時輪詢，避免無謂請求
    setInterval(()=>{
      const box=$('#speaker-status');
      if(box&&box.offsetParent!==null)this.refresh();
    },8000);
  }
};

promptAdmin.init();
causalRulesAdmin.init();
skillsAdmin.init();
speakerAdmin.init();

