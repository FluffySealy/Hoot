// Private Site owner-only migration helper. It does not contact any service.
// Install the lock predicate in EVERY state-writing query before using this.
export const LOCKED_PREDICATE='AND NOT EXISTS (SELECT 1 FROM home_migration_locks WHERE owner_id=?3)';
export async function assertUnlocked(db,owner){
 const lock=await db.prepare('SELECT revision FROM home_migration_locks WHERE owner_id=?').bind(owner).first();
 if(lock)throw Error('Hoot is temporarily paused for migration.');
}
export async function freezeAndSnapshot(db,owner,time=Date.now()){
 if(!owner)throw Error('Verified owner required.');
 await db.prepare('INSERT OR IGNORE INTO home_migration_locks(owner_id,revision,locked_at) SELECT owner_id,revision,? FROM home_saves WHERE owner_id=?').bind(time,owner).run();
 const r=await db.prepare('SELECT s.revision,s.state_json,s.updated_at,l.revision AS locked_revision FROM home_saves s JOIN home_migration_locks l ON s.owner_id=l.owner_id WHERE s.owner_id=?').bind(owner).first();
 if(!r||r.revision!==r.locked_revision)throw Error('No stable snapshot; do not proceed.');
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(r.state_json))),n=>n.toString(16).padStart(2,'0')).join('');
 return {revision:r.revision,state_json:r.state_json,updated_at:r.updated_at,sha256:digest};
}
// No automated unlock: only before new backend activation, or after a
// separately authorized and verified reverse migration to the old D1.
