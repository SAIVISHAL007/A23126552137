const axiosModule = require('axios');
const axios = axiosModule.default || axiosModule;

let config = {
  email: '',
  name: '',
  rollNo: '',
  accessCode: '',
  clientID: '',
  clientSecret: '',
  baseUrl: 'http://4.224.186.213/evaluation-service'
};

let authToken = null;
let tokenExpiry = null;

const configureLogger = (opts) => {
  config = { ...config, ...opts };
};

const getAuthToken = async () => {
  if (authToken && tokenExpiry && Date.now() < tokenExpiry - 60000) {
    return authToken;
  }
  
  try {
    const res = await axios.post(`${config.baseUrl}/auth`, {
      email: config.email,
      name: config.name,
      rollNo: config.rollNo,
      accessCode: config.accessCode,
      clientID: config.clientID,
      clientSecret: config.clientSecret
    });
    
    authToken = res.data.access_token;
    tokenExpiry = res.data.expires_in * 1000; 
    return authToken;
  } catch (err) {
    console.error("Middleware Auth Error:", err);
    return null;
  }
};

const Log = async (stack, level, pkg, message) => {
  const validStacks = ['backend', 'frontend'];
  const validLevels = ['debug', 'info', 'warn', 'error', 'fatal'];
  
  const backendOnly = ["cache", "controller", "cron_job", "db", "domain", "handler", "repository", "route", "service"];
  const frontendOnly = ["api", "component", "hook", "page", "state", "style"];
  const common = ["auth", "config", "middleware", "utils"];
  
  if (!validStacks.includes(stack) || !validLevels.includes(level)) return;

  const validPkg = common.includes(pkg) || 
    (stack === 'backend' && backendOnly.includes(pkg)) ||
    (stack === 'frontend' && frontendOnly.includes(pkg));

  if (!validPkg) return;

  const token = await getAuthToken();
  if (!token) return;

  try {
    await axios.post(`${config.baseUrl}/logs`, {
      stack,
      level,
      package: pkg,
      message
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
  } catch (e) {
  }
};

module.exports = {
  configureLogger,
  Log,
  getAuthToken
};
