const input=document.querySelector('#photo');
const dropzone=document.querySelector('#dropzone');
const preview=document.querySelector('#preview');
const previewImage=document.querySelector('#preview-image');
const analyze=document.querySelector('#analyze');
const reportTitle=document.querySelector('#report-title');
const reportBody=document.querySelector('#report-body');
let photoUrl;

function setResult(title,body){
 reportTitle.textContent=title;
 reportBody.textContent=body;
}
function setPhoto(file){
 if(photoUrl)URL.revokeObjectURL(photoUrl);
 photoUrl='';
 analyze.disabled=true;
 preview.hidden=true;
 dropzone.classList.remove('has-image');
 if(!file){input.value='';return;}
 if(!file.type.startsWith('image/')){setResult('Choose an image file','Use a JPG, PNG or WebP photo.');input.value='';return;}
 if(file.size>15*1024*1024){setResult('This photo is too large','Choose an image under 15 MB.');input.value='';return;}
 photoUrl=URL.createObjectURL(file);
 previewImage.src=photoUrl;
 preview.hidden=false;
 dropzone.classList.add('has-image');
 analyze.disabled=false;
 setResult('Ready for review','Select “Check this photo” to get an observation and one next step.');
}
async function smallPhoto(file){
 const image=new Image();image.src=photoUrl;await image.decode();
 const scale=Math.min(1,1200/Math.max(image.naturalWidth,image.naturalHeight));
 const canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
 canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.72));
 if(!blob||blob.size>2*1024*1024)throw Error('Try a smaller photo.');
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Could not read that photo.'));reader.readAsDataURL(blob);});
}
input.addEventListener('change',()=>setPhoto(input.files[0]));
document.querySelector('#change-photo').addEventListener('click',()=>input.click());
analyze.addEventListener('click',async()=>{
 const file=input.files[0];if(!file)return;
 analyze.disabled=true;analyze.textContent='Checking photo…';setResult('Looking at the photo','This may take a few seconds.');
 try{
  const image=await smallPhoto(file);
  const response=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image})});
  const result=await response.json();
  if(!response.ok)throw Error(result.error||'Could not check this photo.');
  setResult(result.observation,result.next_step);
 }catch(error){setResult('Could not check this photo',error.message||'Try again.');}
 finally{analyze.disabled=!input.files[0];analyze.textContent='Check this photo';}
});
window.addEventListener('beforeunload',()=>{if(photoUrl)URL.revokeObjectURL(photoUrl);});
