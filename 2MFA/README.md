## 2MFA VULNERABILITY


### vulnerability:
 The multi-step MFA flow had two weaknesses: (1) the OTP was not bound to the authenticated user, and (2) there was no rate limit on the verification endpoint.

 
### how i exploited it:
 i took advantage in the fact that the server does not bind the authenticated user to their specific token and doesnt limit the amount of request to the server, and using the POST method and a loop, iwas able to brute force the token.

 
### how i patched it:
 i bound the authenticated user to their specific token generated:`const record= pendingOtps.find(entry=>entry.username === data.username)`**record was a saved data of the user containing the pending otp record by user then compare it to data.otp which will return a match**, then verified if the` record.otp ===Number(data.otp) `also included a rate limiter

 
### what i learnt:
i learned that just having multi-factor authentication in a system doesnt mean its secure but how well its implemented is what matters
