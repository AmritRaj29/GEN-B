export function calculate(values:string[]) {
  if(values.length!==3 || values.some(v=>!/^\d{1,10}(\.\d{1,2})?$/.test(v))) return null
  const parts = values.map(v=>{
    const [whole, fraction=''] = v.split('.')
    return Number(whole)*100+Number(fraction.padEnd(2,'0'))
  })
  const [balance,bills,reserve]=parts
  return {balance,bills,reserve,remaining:balance-bills-reserve}
}
export function rupees(paise:number) {
  return (paise/100).toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:paise%100?2:0})
}
