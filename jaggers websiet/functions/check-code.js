// Maximum attempts per IP
const MAX_ATTEMPTS = 3;

// In-memory store (Cloudflare KV would be better for persistence)
const attemptsMap = new Map();

// Secret code
const SECRET_CODE = "hab3t";

/**
 * POST handler for the code page
 */
export async function onRequestPost({ request, env, cf }) {
  const ip = request.headers.get("cf-connecting-ip") || "unknown";

  const body = await request.json();
  const code = (body.code || "").trim();

  // Get attempts for this IP
  let attempts = attemptsMap.get(ip) || 0;

  if(attempts >= MAX_ATTEMPTS){
    return new Response(JSON.stringify({ success:false, message:"Too many attempts.", locked:true }), { status:200 });
  }

  if(code === SECRET_CODE){
    attemptsMap.delete(ip); // reset on success
    return new Response(JSON.stringify({ success:true, message:"Correct code!" }), { status:200 });
  } else {
    attempts++;
    attemptsMap.set(ip, attempts);
    return new Response(JSON.stringify({ 
      success:false, 
      message:`Wrong code (${attempts} of ${MAX_ATTEMPTS} attempts)`, 
      locked: attempts >= MAX_ATTEMPTS 
    }), { status:200 });
  }
}
