const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function familyAccessMessage(value){
 if(!value||typeof value.enforced!=='boolean'||typeof value.friend!=='boolean'||typeof value.online!=='boolean')throw Error('Unknown Arena access');
 if(!value.enforced)return 'Closed testing: the reviewed-access policy is not active yet. Current test access continues; the public beta is not open.';
 if(!value.friend&&!value.online)return 'New Arena matches need review. Your account saves and guest play are still available. Ask a parent or contact support if you need help.';
 return 'Friend invitations: '+(value.friend?'reviewed contact pairs only':'not approved')+'. Online matchmaking: '+(value.online?'reviewed tester access':'not approved')+'. Existing matches are not interrupted.';
}
export async function readFamilyAccess(client,userId){
 if(!uuid.test(userId))throw Error('Verified account required');
 const {data,error}=await client.rpc('scanborn_family_access',{p_expected:userId});
 if(error)throw error;
 return familyAccessMessage(data);
}
