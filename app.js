/* PIXELFORGE */
(function(){
  'use strict';
  var $=function(s){return document.querySelector(s)};
  var canvas=$('#canvas'),ctx=canvas.getContext('2d'),img=null,op='resize';
  var file=$('#file'),drop=$('#drop'),empty=$('#empty'),panel=$('#panel');

  function load(src){
    var im=new Image();
    im.onload=function(){img=im;render();empty.style.display='none';canvas.classList.add('show')};
    im.src=src;
  }
  drop.addEventListener('click',function(){file.click()});
  file.addEventListener('change',function(){if(this.files[0])load(URL.createObjectURL(this.files[0]))});
  ['dragover','dragenter'].forEach(function(e){drop.addEventListener(e,function(ev){ev.preventDefault();drop.classList.add('drag')})});
  ['dragleave','drop'].forEach(function(e){drop.addEventListener(e,function(ev){ev.preventDefault();drop.classList.remove('drag')})});
  drop.addEventListener('drop',function(ev){if(ev.dataTransfer.files[0])load(URL.createObjectURL(ev.dataTransfer.files[0]))});

  var PANELS={
    resize:'<h3>缩放尺寸</h3><div class="fld"><label>宽度 (px)</label><div class="row"><input type="text" id="rw" value="800"><span class="val" id="rhint"></span></div></div><div class="fld"><label>质量</label><input type="range" id="rq" min="10" max="100" value="90"></div><button class="apply" id="apply">应用缩放</button><div class="info" id="info"></div>',
    gray:'<h3>黑白处理</h3><div class="fld"><label>灰度强度</label><input type="range" id="ga" min="0" max="100" value="100"><span class="val" id="gav">100%</span></div><button class="apply" id="apply">应用黑白</button><div class="info">拖动滑块调整灰度混合程度</div>',
    rotate:'<h3>旋转图像</h3><div class="fld"><label>角度</label><div class="row"><input type="range" id="ra" min="-180" max="180" value="90"><span class="val" id="rav">90°</span></div></div><button class="apply" id="apply">旋转</button><button class="apply" id="apply2" style="background:#fff;color:var(--blue);border:1px solid var(--blue);margin-top:8px">逆时针 90°</button><div class="info">顺时针旋转指定角度</div>',
    format:'<h3>格式转换</h3><div class="fld"><label>输出格式</label><select id="fmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WEBP</option></select></div><div class="fld"><label>质量</label><input type="range" id="fq" min="10" max="100" value="90"></div><button class="apply" id="apply">转换格式</button><div class="info">下载时按所选格式保存</div>',
    watermark:'<h3>添加水印</h3><div class="fld"><label>水印文字</label><input type="text" id="wt" value="PIXELFORGE"></div><div class="fld"><label>字号</label><input type="range" id="ws" min="12" max="80" value="36"></div><div class="fld"><label>透明度</label><input type="range" id="wo" min="10" max="100" value="40"></div><button class="apply" id="apply">添加水印</button><div class="info">水印将绘制在图片右下角</div>'
  };

  function drawBase(){
    if(!img)return;
    canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0);
  }
  function render(){
    drawBase();panel.innerHTML=PANELS[op];bind();updateInfo();
  }
  function updateInfo(){
    var el=$('#info');if(el&&img)el.textContent='原图 '+img.naturalWidth+' × '+img.naturalHeight+' px';
    var rh=$('#rhint');if(rh&&img)rh.textContent=Math.round(img.naturalHeight*(parseInt($('#rw').value)||800)/img.naturalWidth)+'px';
  }
  function bind(){
    if(!img)return;
    var rw=$('#rw');if(rw)rw.addEventListener('input',updateInfo);
    var ga=$('#ga');if(ga)ga.addEventListener('input',function(){$('#gav').textContent=this.value+'%'});
    var ra=$('#ra');if(ra)ra.addEventListener('input',function(){$('#rav').textContent=this.value+'°'});
    var a=$('#apply');if(a)a.addEventListener('click',applyOp);
    var a2=$('#apply2');if(a2)a2.addEventListener('click',function(){rotateImg(-90)});
  }
  function applyOp(){
    if(!img)return;
    if(op==='resize'){
      var w=parseInt($('#rw').value)||800,h=Math.round(img.naturalHeight*w/img.naturalWidth);
      var tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;
      tmp.getContext('2d').drawImage(img,0,0,w,h);
      img=new Image();img.onload=render;img.src=tmp.toDataURL();
    }else if(op==='gray'){
      drawBase();var id=ctx.getImageData(0,0,canvas.width,canvas.height),d=id.data,r=parseInt($('#ga').value)/100;
      for(var i=0;i<d.length;i+=4){var g=d[i]*.299+d[i+1]*.587+d[i+2]*.114;d[i]=d[i]*(1-r)+g*r;d[i+1]=d[i+1]*(1-r)+g*r;d[i+2]=d[i+2]*(1-r)+g*r}
      ctx.putImageData(id,0,0);
    }else if(op==='rotate'){rotateImg(parseInt($('#ra').value)||0)}
    else if(op==='watermark'){
      drawBase();var t=$('#wt').value||'WATERMARK',s=parseInt($('#ws').value)||36,o=parseInt($('#wo').value)/100;
      ctx.font='bold '+s+'px sans-serif';ctx.fillStyle='rgba(255,255,255,'+o+')';
      ctx.textAlign='right';ctx.fillText(t,canvas.width-20,canvas.height-20);
      ctx.fillStyle='rgba(0,0,0,'+(o*.6)+')';ctx.textAlign='right';ctx.fillText(t,canvas.width-18,canvas.height-22);
    }
  }
  function rotateImg(deg){
    var tmp=document.createElement('canvas'),c=tmp.getContext('2d');
    var rad=deg*Math.PI/180,sin=Math.abs(Math.sin(rad)),cos=Math.abs(Math.cos(rad));
    tmp.width=img.naturalWidth*cos+img.naturalHeight*sin;
    tmp.height=img.naturalWidth*sin+img.naturalHeight*cos;
    c.translate(tmp.width/2,tmp.height/2);c.rotate(rad);
    c.drawImage(img,-img.naturalWidth/2,-img.naturalHeight/2);
    img=new Image();img.onload=render;img.src=tmp.toDataURL();
  }
  document.querySelectorAll('.tool').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.tool').forEach(function(x){x.classList.remove('active')});
      b.classList.add('active');op=b.getAttribute('data-op');render();
    });
  });
  $('#dlBtn').addEventListener('click',function(){
    if(!img)return;
    var type='image/png';var f=$('#fmt');if(f)type=f.value;
    var a=document.createElement('a');a.download='image.'+(type.split('/')[1]==='jpeg'?'jpg':type.split('/')[1]);
    a.href=canvas.toDataURL(type,0.9);a.click();
  });
})();
