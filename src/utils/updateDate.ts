// Expo createdAt describes the running update artifact, not its installation time.
export function formatRunningUpdateDate(createdAt:Date|null|undefined,locale:string):string|null{
  if(!(createdAt instanceof Date)||!Number.isFinite(createdAt.getTime())) return null;
  try{return new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeStyle:"short"}).format(createdAt);}
  catch{return createdAt.toISOString();}
}
