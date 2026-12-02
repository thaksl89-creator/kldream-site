// 상담 신청 접수처 주소. 비어 있으면 이메일 앱으로 보냅니다.
// 상담 신청 접수처(구글 Apps Script 웹 앱 주소)
var FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbziMV2D70-3-1NqZ01APF8w2dfbsMdKSIKf0ZCyMp_6Ou6CpmAGy0fzgsHIMa6M3YL9TQ/exec';

(function(){
  // 사업영역 펼치기
  document.querySelectorAll('.acc-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var panel = btn.parentElement.querySelector('.acc-panel');
      var open = btn.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.acc-btn').forEach(function(b){
        b.setAttribute('aria-expanded','false');
        var p=b.parentElement.querySelector('.acc-panel'); if(p) p.hidden=true;
        var s=b.querySelector('span:last-child'); if(s) s.textContent='+';
      });
      if(!open){ btn.setAttribute('aria-expanded','true'); panel.hidden=false; btn.querySelector('span:last-child').textContent='−'; }
    });
  });
  // 구독 기간별 요금
  var prices = { m:['70','100'], '6':['63','90'], '12':['59.5','85'] };
  document.querySelectorAll('.term-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var t = btn.dataset.term;
      document.querySelector('[data-price="basic"]').textContent = prices[t][0];
      document.querySelector('[data-price="plus"]').textContent = prices[t][1];
      document.querySelectorAll('.term-btn').forEach(function(b){
        var on = b === btn;
        b.setAttribute('aria-pressed', on);
        b.style.fontWeight = on ? 800 : 500; b.style.color = on ? '#FFFFFF' : '#8E8E8E';
        b.style.borderBottomColor = on ? '#F18E39' : 'transparent';
      });
    });
  });
  // 기존 검색 vs AI 검색
  var S = {"old": {"query": "꿀고구마 추천", "resLabel": "보여지는 결과", "result": "상품 목록이 쭉 나열됩니다.\n고객이 가격과 후기를 하나씩 직접 비교합니다.", "need": "필요한 것 → 상품명·검색 키워드 최적화 (SEO)"}, "ai": {"query": "부모님 간식으로 좋은 고구마는?", "resLabel": "AI가 하는 일", "result": "질문의 뜻을 이해하고 여러 정보를 읽어\n한두 개 상품을 골라 이유와 함께 답합니다.\n이때 정보가 정확하고 분명한 상품이 선택됩니다.", "need": "필요한 것 → 원산지·규격·보관법 같은 정확한 정보, 질문형 콘텐츠와 FAQ (GEO · AEO)"}};
  document.querySelectorAll('.search-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var k = btn.dataset.search, d = S[k];
      Object.keys(d).forEach(function(f){ var el=document.querySelector('[data-s="'+f+'"]'); if(el) el.textContent=d[f]; });
      document.querySelectorAll('.search-btn').forEach(function(b){
        var on = b === btn;
        b.setAttribute('aria-pressed', on);
        b.style.fontWeight = on ? 800 : 500; b.style.color = on ? '#FFFFFF' : '#8E8E8E';
        b.style.borderBottomColor = on ? (b.dataset.search==='ai' ? '#F18E39' : '#FFFFFF') : 'transparent';
      });
    });
  });
  // 상담 신청
  var form = document.getElementById('consult-form');
  if (form) form.addEventListener('submit', function(e){
    e.preventDefault();
    var btn = form.querySelector('button[type="submit"]');
    var fd = new FormData(form), payload = {};
    fd.forEach(function(v,k){ payload[k]=v; });
    payload.submittedAt = new Date().toISOString();
    function done(){ document.getElementById('form-wrap').hidden = true; document.getElementById('form-done').hidden = false; form.reset(); }
    if (!FORM_ENDPOINT) { // 접수처 연결 전: 이메일 앱으로 보내기
      var lines = ['기업명: '+payload.company,'담당자: '+payload.name,'연락처: '+payload.phone,'쇼핑몰 주소: '+payload.mall,'관심 서비스: '+(payload.service||''),'','상담 내용:',payload.message||''];
      location.href = 'mailto:kldream.co@gmail.com?subject=' + encodeURIComponent('[KLDREAM 홈페이지] 상담 신청 - '+payload.company) + '&body=' + encodeURIComponent(lines.join('\n'));
      done(); var t=document.querySelectorAll('#form-done p')[1]; if(t) t.textContent='이메일 앱이 열리면 전송 버튼을 눌러 주세요. 메일 앱이 열리지 않으면 kldream.co@gmail.com 또는 010-5352-1302로 연락 부탁드립니다.'; return;
    }
    btn.disabled = true; btn.textContent = '보내는 중…';
    fetch(FORM_ENDPOINT, { method:'POST', mode:'no-cors', headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify(payload) })
      .then(function(){ done(); })
      .catch(function(){ alert('전송에 실패했습니다. 010-5352-1302로 연락 부탁드립니다.'); })
      .finally(function(){ btn.disabled = false; btn.textContent = '무료 진단 신청하기 →'; });
  });
  var reset = document.getElementById('form-reset');
  if (reset) reset.addEventListener('click', function(){ document.getElementById('form-done').hidden = true; document.getElementById('form-wrap').hidden = false; });
})();
