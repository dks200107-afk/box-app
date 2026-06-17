const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, 'index.html');
let html = fs.readFileSync(indexPath, 'utf-8');

// 1. 좌측 영역 (상식 팁 아래) 하단에 320x100 배너 추가
const tipsTarget = `        </ul>
      </div>

    </section>`;

const adfitBannerLeft = `        </ul>
      </div>

      <!-- 카카오 애드핏 배너 (좌측 하단) -->
      <div class="flex justify-center mt-4">
        <ins class="kakao_ad_area" style="display:none;" 
          data-ad-unit="DAN-여기에_좌측배너_ID입력" 
          data-ad-width="320" 
          data-ad-height="100"></ins> 
      </div>
    </section>`;

if (html.includes(tipsTarget)) {
  html = html.replace(tipsTarget, adfitBannerLeft);
}

// 2. 광고 잠금 해제 모달 내부에 250x250 사각형 배너 추가
const modalTarget = `      <div class="relative w-16 h-16 mx-auto">
        <div class="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
        <div class="absolute inset-0 border-4 border-t-purple-600 rounded-full animate-spin"></div>`;

const adfitBannerModal = `      <!-- 카카오 애드핏 배너 (모달 내부) -->
      <div class="flex justify-center mb-4 min-h-[250px] bg-slate-50 rounded-xl overflow-hidden">
        <ins class="kakao_ad_area" style="display:none;" 
          data-ad-unit="DAN-여기에_모달배너_ID입력" 
          data-ad-width="250" 
          data-ad-height="250"></ins> 
      </div>

      <div class="relative w-16 h-16 mx-auto">
        <div class="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
        <div class="absolute inset-0 border-4 border-t-purple-600 rounded-full animate-spin"></div>`;

if (html.includes(modalTarget)) {
  html = html.replace(modalTarget, adfitBannerModal);
}

// 3. HTML 하단에 카카오 애드핏 공통 스크립트 로드 추가
const scriptTarget = `  <script>
    
    // 다국어 사전`;

const adfitScript = `  <!-- 카카오 애드핏 공통 자바스크립트 -->
  <script type="text/javascript" src="//t1.daumcdn.net/kas/static/ba.min.js" async></script>
  
  <script>
    
    // 다국어 사전`;

if (html.includes(scriptTarget)) {
  html = html.replace(scriptTarget, adfitScript);
}

fs.writeFileSync(indexPath, html);
console.log('✅ 카카오 애드핏 배너 영역이 index.html에 성공적으로 추가되었습니다!');
console.log('📌 나중에 카카오 애드핏 사이트에서 발급받은 DAN-... 코드를 index.html에서 찾아 교체해주세요.');
