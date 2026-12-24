export type Entry={title:string,amount:number,kind:'Income'|'Expense'|'Bill',date:number,category:string}
export const categories=['Food','Travel','Shopping','Other']
export const limits=[500000,300000,400000,200000]
export function day(offset=0){
  const d=new Date()
  return new Date(d.getFullYear(),d.getMonth(),d.getDate()+offset).getTime()
}
export function examples():Entry[]{
  return [
    ['Grocery run',850,'Expense',0,'Food'],
    ['Freelance payment',6500,'Income',-1,'Work'],
    ['Metro pass',600,'Expense',-2,'Travel'],
    ['Headphones',2300,'Expense',-3,'Shopping'],
    ['Lunch',520,'Expense',-4,'Food'],
    ['Taxi',480,'Expense',-5,'Travel'],
    ['Design project',3500,'Income',-6,'Work'],
    ['Groceries',1750,'Expense',-10,'Food'],
    ['Train tickets',1400,'Expense',-14,'Travel'],
    ['Salary',32000,'Income',-20,'Work'],
    ['Electricity',1200,'Bill',1,'Utilities'],
    ['Home Wi-Fi',799,'Bill',3,'Internet'],
    ['Rent',8000,'Bill',6,'Housing']
  ].map(([title,amount,kind,offset,category])=>({title,amount:Number(amount)*100,kind,date:day(Number(offset)),category} as Entry))
}
export function sum(rows:Entry[],kind:Entry['kind']){
  return rows.reduce((total,r)=>total+(r.kind===kind?r.amount:0),0)
}
export function series(rows:Entry[],span:number){
  const step=span===7?1:5
  return Array.from({length:span/step},(_,i)=>{
    const start=1-span+i*step
    const slice=rows.filter(r=>r.date>=day(start)&&r.date<day(start+step))
    return {date:day(start),income:sum(slice,'Income'),expense:sum(slice,'Expense')}
  })
}
