const note=document.querySelector('#notes'),openNote=document.querySelector('.about')
openNote.onclick=()=>{note.showModal();note.scrollTop=0;openNote.setAttribute('aria-expanded','true')}
note.onclose=()=>{note.querySelector('details')?.removeAttribute('open');openNote.setAttribute('aria-expanded','false');openNote.focus({preventScroll:true})}
note.querySelector('#dismiss').onclick=()=>note.close()
note.addEventListener('click',e=>{if(e.target===note)note.close()})
