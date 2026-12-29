/*
 * Copyright (c) 2012-2026 Jason Morley
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

// Adapted from TouchListener, https://github.com/gameplaycolor/gameplaycolor/blob/d87bc370930d5ebdff79791c3e45b4fc723ec893/src/js/touchlistener.js
// Pointer events allow a held direction and an independent tap. Keep the last
// coordinates for release, including on platforms which omit the final sample.
function bayTouch(element,delegate){
 const pointers=new Map()
 function convert(event){
   const r=element.getBoundingClientRect()
   return {x:(event.clientX-r.left)/r.width,y:(event.clientY-r.top)/r.height}
 }
 function dispatchEvent(state,event){
   const id=event.pointerId
   if(state==='start'){
     if(event.button!==0)return
     element.setPointerCapture(id)
   }else if(!pointers.has(id))return
   const end=state==='end'||state==='cancel'
   const pos=end?pointers.get(id):convert(event)
   if(end)pointers.delete(id)
   else pointers.set(id,pos)
   delegate(state,pos,event.timeStamp,event)
 }
 for(const [event,state] of Object.entries({pointerdown:'start',pointermove:'move',pointerup:'end',pointercancel:'cancel',lostpointercapture:'cancel'}))
   element.addEventListener(event,e=>dispatchEvent(state,e))
 element.addEventListener('contextmenu',e=>e.preventDefault())
}
