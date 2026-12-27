import {useState} from 'react'

// Only lightweight demo state belongs in this tab. Never store application files or form details.
export function useTab(key,initial){
  const storageKey='iq.'+key
  const [value,setValue]=useState(()=>{
    try{return JSON.parse(sessionStorage.getItem(storageKey))??initial}
    catch{return initial}
  })
  return [value,next=>{
    try{sessionStorage.setItem(storageKey,JSON.stringify(next))}catch{}
    setValue(next)
  }]
}
