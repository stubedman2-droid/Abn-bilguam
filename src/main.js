import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL } from "@ffmpeg/util";
import "./style.css";

document.querySelector("#app").innerHTML = `
<header><nav><b class="brand">survive<span>ZENO</span> STUDIO</b><small>VIDEO PREP • TIKTOK READY</small></nav></header>
<main><section class="hero"><small class="red">YOUR CLIP. YOUR QUALITY.</small><h1>جهّز فيديوهاتك قبل تيك توك</h1><p>اختر الفيديو وإعدادات التصدير وأضف اسمك قبل الحفظ.</p></section>
<div class="layout">
<section class="panel"><h2>① ارفع الفيديو</h2>
<label class="upload" for="file"><b class="red">↥</b><strong>اختيار الفيديو</strong><small>MP4 • MOV • MKV • WEBM</small></label>
<input id="file" type="file" accept="video/*,.mkv,.mov,.webm"><video id="preview" controls playsinline></video><p id="meta">لم يتم اختيار فيديو بعد</p>
<div class="note">لا يوجد حد ثابت للحجم أو المدة داخل الموقع، لكن المعالجة تعتمد على ذاكرة جهازك. الملفات الكبيرة جدًا قد لا تكفيها ذاكرة المتصفح.</div></section>
<section class="panel"><h2>② إعدادات التصدير</h2><div class="fields">
<label>الدقة<select id="res"><option value="source">الأصلية</option><option value="1080">1080p</option><option value="1440">1440p / 2K</option><option value="2160">4K</option></select></label>
<label>معدل الإطارات<select id="fps"><option value="source">الأصلي</option><option>30</option><option selected>60</option><option>120</option></select></label>
<label>الاتجاه<select id="ratio"><option value="9:16">عمودي 9:16</option><option value="16:9">أفقي 16:9</option><option value="original">الأصلي</option></select></label>
<label>الجودة<select id="crf"><option value="18">عالية جدًا</option><option value="20" selected>عالية ومتوازنة</option><option value="23">متوسطة</option><option value="26">حجم أصغر</option></select></label>
<label>سرعة المعالجة<select id="speed"><option>ultrafast</option><option selected>veryfast</option><option>faster</option><option>fast</option></select></label>
<label class="full">الاسم على الفيديو<input id="wm" value="surviveZENO" maxlength="32"></label>
<label>مكان الاسم<select id="pos"><option value="bottom">أسفل</option><option value="top">أعلى</option><option value="center">المنتصف</option></select></label>
<label>حجم الاسم<select id="wmsize"><option value="small">صغير</option><option selected value="medium">متوسط</option><option value="large">كبير</option></select></label>
<label class="full check"><input id="addwm" type="checkbox" checked> إضافة الاسم كعلامة مائية</label></div>
<div class="actions"><button id="go" disabled>ابدأ المعالجة والتصدير</button><button id="reset" class="secondary">إعادة الضبط</button></div>
<div id="status" class="status">ارفع فيديو أولًا.</div><div class="progress"><div id="bar"></div></div>
<div id="download" hidden><a id="link" download="surviveZENO.mp4">تنزيل الفيديو الناتج</a></div></section></div>
<div class="note">مهم: تيك توك يعيد ضغط الفيديو بعد رفعه، ولا توجد إعدادات تضمن منع الضغط تمامًا. و120 FPS لا يصنع إطارات حقيقية غير موجودة في المصدر.</div>
<footer>surviveZENO Studio • GitHub Pages</footer></main>`;

const $ = id => document.getElementById(id);
let file=null, ffmpeg=null, ready=false, resultUrl=null, sourceUrl=null;
const say = t => $("status").textContent=t;

$("file").addEventListener("change", () => {
  file=$("file").files?.[0]||null;
  if(resultUrl) URL.revokeObjectURL(resultUrl);
  $("download").hidden=true;
  if(sourceUrl) URL.revokeObjectURL(sourceUrl);
  if(!file){$("go").disabled=true;return;}
  sourceUrl=URL.createObjectURL(file); $("preview").src=sourceUrl; $("preview").style.display="block";
  $("meta").textContent=`${file.name} • ${(file.size/1048576).toFixed(1)} MB`;
  $("go").disabled=false; say("تم اختيار الفيديو. يمكنك بدء التصدير.");
});

async function initFFmpeg(){
  if(ready)return;
  say("تحميل محرك الفيديو لأول مرة…");
  ffmpeg=new FFmpeg();
  ffmpeg.on("progress",({progress})=>{
    const n=Math.max(0,Math.min(100,Math.round(progress*100)));
    $("bar").style.width=n+"%"; say(`جاري المعالجة… ${n}%`);
  });
  const base="https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";
  // Vite bundles the FFmpeg wrapper worker locally, avoiding the cross-origin Worker error.
  await ffmpeg.load({
    coreURL:await toBlobURL(`${base}/ffmpeg-core.js`,"text/javascript"),
    wasmURL:await toBlobURL(`${base}/ffmpeg-core.wasm`,"application/wasm")
  });
  ready=true;
}
function watermark(text){
  const c=document.createElement("canvas"); c.width=900;c.height=160;
  const x=c.getContext("2d"), size=$("wmsize").value==="small"?40:$("wmsize").value==="large"?72:56;
  x.font=`900 ${size}px Arial`;x.textAlign="center";x.textBaseline="middle";
  x.lineWidth=6;x.strokeStyle="#000";x.fillStyle="#fff";
  x.strokeText(text,450,80);x.fillText(text,450,80);
  return Uint8Array.from(atob(c.toDataURL("image/png").split(",")[1]),ch=>ch.charCodeAt(0));
}
function filters(){
  const r=$("res").value, ratio=$("ratio").value, f=[];
  if(r!=="source" && ratio!=="original"){
    const n=Number(r), [w,h]=ratio==="9:16"?[Math.round(n*9/16),n]:[n,Math.round(n*9/16)];
    f.push(`scale=${w}:${h}:force_original_aspect_ratio=decrease`,`pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:black`);
  } else if(r!=="source"){
    f.push(`scale='if(gte(iw,ih),min(iw,${r}),-2)':'if(gte(iw,ih),-2,min(ih,${r}))'`);
  } else if(ratio!=="original"){
    const [w,h]=ratio==="9:16"?[1080,1920]:[1920,1080];
    f.push(`scale=${w}:${h}:force_original_aspect_ratio=decrease`,`pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:black`);
  }
  if($("fps").value!=="source") f.push(`fps=${$("fps").value}`);
  f.push("setsar=1","format=yuv420p"); return f;
}
$("go").addEventListener("click",async()=>{
  if(!file)return;
  $("go").disabled=true;$("reset").disabled=true;$("bar").style.width="0%";
  try{
    await initFFmpeg();
    const ext=(file.name.split(".").pop()||"mp4").toLowerCase().replace(/[^a-z0-9]/g,"")||"mp4";
    const input=`source.${ext}`, output="surviveZENO-output.mp4";
    await ffmpeg.writeFile(input,new Uint8Array(await file.arrayBuffer()));
    const vf=filters(), args=["-i",input];
    const add=$("addwm").checked && $("wm").value.trim();
    if(add){
      await ffmpeg.writeFile("wm.png",watermark($("wm").value.trim()));
      const p=$("pos").value, xy=p==="top"?"(main_w-overlay_w)/2:35":p==="center"?"(main_w-overlay_w)/2:(main_h-overlay_h)/2":"(main_w-overlay_w)/2:main_h-overlay_h-45";
      args.push("-i","wm.png","-filter_complex",`[0:v]${vf.join(",")}[v];[1:v]format=rgba[w];[v][w]overlay=${xy}[out]`,"-map","[out]","-map","0:a?");
    }else args.push("-vf",vf.join(","),"-map","0:v:0","-map","0:a?");
    args.push("-c:v","libx264","-preset",$("speed").value,"-crf",$("crf").value,
      "-profile:v","high","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart","-y",output);
    say("جاري المعالجة. اترك الصفحة مفتوحة حتى ينتهي التصدير.");
    await ffmpeg.exec(args);
    const data=await ffmpeg.readFile(output), blob=new Blob([data.buffer],{type:"video/mp4"});
    resultUrl=URL.createObjectURL(blob);$("link").href=resultUrl;$("download").hidden=false;
    $("bar").style.width="100%";say(`اكتمل التصدير • ${(blob.size/1048576).toFixed(1)} MB`);
    try{await ffmpeg.deleteFile(input);await ffmpeg.deleteFile(output);if(add)await ffmpeg.deleteFile("wm.png");}catch{}
  }catch(e){console.error(e);say(`تعذرت المعالجة: ${e.message||e}. جرّب فيديو أقصر أو دقة أقل وتأكد من الإنترنت.`);}
  finally{$("go").disabled=!file;$("reset").disabled=false;}
});
$("reset").addEventListener("click",()=>{
  $("file").value="";file=null;$("preview").removeAttribute("src");$("preview").style.display="none";
  $("meta").textContent="لم يتم اختيار فيديو بعد";$("go").disabled=true;
  $("res").value="source";$("fps").value="source";$("ratio").value="9:16";$("crf").value="20";
  $("speed").value="veryfast";$("wm").value="surviveZENO";$("pos").value="bottom";$("wmsize").value="medium";$("addwm").checked=true;
  if(resultUrl)URL.revokeObjectURL(resultUrl);if(sourceUrl)URL.revokeObjectURL(sourceUrl);
  resultUrl=sourceUrl=null;$("download").hidden=true;$("bar").style.width="0%";say("تمت إعادة الضبط.");
});
