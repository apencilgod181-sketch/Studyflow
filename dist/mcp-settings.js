function mcpConnectionCard() {
  return `<section class="card"><h2>Connect an AI assistant</h2>
  <p>Use an MCP client that supports a custom Bearer token. Tokens expire after 30 days. Creating a token replaces the previous one.</p>
  <p>Endpoint <code>${esc(location.origin)}/mcp</code></p>
  <label style="display:flex;gap:12px"><input type="checkbox" id="mcp-write" style="width:auto"> Allow assignment changes and calendar imports</label>
  <div class="timer-controls"><button class="button secondary" data-mcp-token="create">Create access token</button><button class="text-button" data-mcp-token="revoke">Revoke access</button></div>
  <p id="mcp-token-status" role="status"></p><label id="mcp-token-result" hidden>Copy this token now. Treat it like a password.<input id="mcp-token-value" readonly autocomplete="off"></label>
  </section>`;
}
document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-mcp-token]');
  if(!button) return;
  const owner=globalThis.studyAccount.user?.id;
  if(!owner) return;
  const status=document.querySelector('#mcp-token-status');
  const output=document.querySelector('#mcp-token-result');
  output.hidden=true;
  document.querySelector('#mcp-token-value').value='';
  button.disabled=true;
  try {
    const response=await fetch('/api/mcp-token',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-StudyFlow-Account':owner},body:JSON.stringify({write:document.querySelector('#mcp-write').checked,revoke:button.dataset.mcpToken==='revoke'})});
    const result=await response.json();
    if(!response.ok) throw Error(result.error);
    if(!document.contains(status)||owner!==globalThis.studyAccount.user?.id) return;
    if(result.token){
      document.querySelector('#mcp-token-value').value=result.token;
      output.hidden=false;
      status.textContent='Token created. Configure it as Authorization: Bearer <token> in your MCP client.';
    }else status.textContent='MCP access revoked.';
  }catch(error){status.textContent=error.message;}finally{button.disabled=false;}
});
