import { API_BASE_URL } from "./api";
export interface SignedInUser { id: number; email: string; role: "observer" | "reviewer"; }
export async function signIn(email: string, password: string): Promise<{access_token:string; user:SignedInUser}> {
 const response = await fetch(API_BASE_URL + "/api/auth/token", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
 const body = await response.json() as {access_token:string;user:SignedInUser;detail?:string};
 if (!response.ok) throw new Error(body.detail || "Sign in failed");
 return body;
}
