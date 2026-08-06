const safe=value=>String(value||'Letter').trim().replace(/[^a-zA-Z0-9]+/g,'_').replace(/^_|_$/g,'');
export const downloadLetterPdf=async(element,formatName,studentName,institutionName='')=>{
  if(!element)throw new Error('Letter preview is unavailable.');
  const [{default:html2canvas},{default:jsPDF}]=await Promise.all([import('html2canvas'),import('jspdf')]);
  const canvas=await html2canvas(element,{scale:2,useCORS:true,backgroundColor:'#ffffff',windowWidth:element.scrollWidth});
  const pdf=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});const margin=10,pageW=210-margin*2,pageH=297-margin*2;const imgW=pageW;const imgH=canvas.height*imgW/canvas.width;let heightLeft=imgH,position=margin;
  const data=canvas.toDataURL('image/jpeg',0.96);pdf.addImage(data,'JPEG',margin,position,imgW,imgH);heightLeft-=pageH;
  while(heightLeft>0){position=margin-(imgH-heightLeft);pdf.addPage();pdf.addImage(data,'JPEG',margin,position,imgW,imgH);heightLeft-=pageH;}
  const institutionPart=institutionName?`_${safe(institutionName)}`:'';
  pdf.save(`${safe(formatName)}${institutionPart}_${safe(studentName)}.pdf`);
};
