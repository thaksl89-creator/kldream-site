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
  // 상담 문의 · 무료 진단 신청서 (같은 구글 시트로 접수, '관심 서비스' 칸 앞에 [유형] 표시)
  function vals(form, name){ return Array.prototype.map.call(form.querySelectorAll('input[name="'+name+'"]:checked'), function(i){ return i.value; }); }
  document.querySelectorAll('form.lead-form').forEach(function(form){
    var area = form.closest('.form-area');
    var wrap = area.querySelector('.form-wrap'), doneBox = area.querySelector('.form-done');
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]'), label = btn.textContent;
      var fd = new FormData(form), p = {};
      fd.forEach(function(v,k){ if (k !== 'channel' && k !== 'concern') p[k] = v; });
      if (form.dataset.type === 'diagnosis') {
        p.service = '[무료 진단] 채널: ' + (vals(form,'channel').join(', ') || '-');
        p.message = '대표 상품: ' + (p.products || '-') + '\n고민: ' + (vals(form,'concern').join(', ') || '-') + '\n메모: ' + (p.message || '-');
        delete p.products;
      } else {
        p.service = '[상담 문의] ' + (p.service || '');
        p.mall = p.mall || '-';
        if (p.email) p.message = '이메일: ' + p.email + '\n' + (p.message || '');
        delete p.email;
      }
      p.submittedAt = new Date().toISOString();
      function done(){ wrap.hidden = true; doneBox.hidden = false; form.reset(); }
      if (!FORM_ENDPOINT) {
        var body = '유형: ' + p.service + '\n기업명: ' + p.company + '\n담당자: ' + p.name + '\n연락처: ' + p.phone + '\n쇼핑몰 주소: ' + p.mall + '\n\n' + (p.message || '');
        location.href = 'mailto:kldream.co@gmail.com?subject=' + encodeURIComponent('[KLDREAM 홈페이지] ' + p.service + ' - ' + p.company) + '&body=' + encodeURIComponent(body);
        done(); var t = doneBox.querySelector('.form-done-text'); if (t) t.textContent = '이메일 앱이 열리면 전송 버튼을 눌러 주세요. 메일 앱이 열리지 않으면 kldream.co@gmail.com로 연락 부탁드립니다.';
        return;
      }
      btn.disabled = true; btn.textContent = '보내는 중…';
      fetch(FORM_ENDPOINT, { method:'POST', mode:'no-cors', headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify(p) })
        .then(function(){ done(); })
        .catch(function(){ alert('전송에 실패했습니다. kldream.co@gmail.com으로 연락 부탁드립니다.'); })
        .finally(function(){ btn.disabled = false; btn.textContent = label; });
    });
    area.querySelector('.form-reset').addEventListener('click', function(){ doneBox.hidden = true; wrap.hidden = false; });
  });
})();
/* 카카오톡 채널 상담 버튼 (모든 페이지 오른쪽 아래) */
(function(){
  var KAKAO_URL = 'https://pf.kakao.com/_WQkeX/chat';
  var a = document.createElement('a');
  a.className = 'kakao-float'; a.href = KAKAO_URL; a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', '카카오톡으로 상담하기');
  a.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="#191919" d="M12 3C6.48 3 2 6.54 2 10.9c0 2.82 1.87 5.29 4.69 6.69l-.96 3.53c-.08.31.26.56.53.38l4.17-2.77c.51.06 1.03.09 1.57.09 5.52 0 10-3.54 10-7.92S17.52 3 12 3z"/></svg><span>카톡 상담</span>';
  document.body.appendChild(a);
})();
