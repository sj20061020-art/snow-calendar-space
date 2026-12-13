const note=document.querySelector('#notes'),openNote=document.querySelector('.about')
openNote.onclick=()=>{note.showModal();openNote.setAttribute('aria-expanded','true')}
note.onclose=()=>{openNote.setAttribute('aria-expanded','false');openNote.focus({preventScroll:true})}
note.querySelector('#dismiss').onclick=()=>note.close()
note.addEventListener('click',e=>{if(e.target===note)note.close()})
