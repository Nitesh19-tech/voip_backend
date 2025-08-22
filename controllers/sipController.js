const fs = require('fs');
const { exec } = require('child_process');
const SipAccount = require('../models/SipAccount');

// 🔧 Helper: Generate pjsip.conf from DB
const generatePJSIPConfig = async () => {
  const accounts = await SipAccount.find();
  let config = `[transport-udp]\ntype=transport\nprotocol=udp\nbind=0.0.0.0:5060\n\n`;

  accounts.forEach(acc => {
    config += `
[${acc.username}]
type=endpoint
context=internal
disallow=all
allow=ulaw
auth=auth${acc.username}
aors=${acc.username}
direct_media=no
force_rport=yes
rewrite_contact=yes
rtp_symmetric=yes

[auth${acc.username}]
type=auth
auth_type=userpass
username=${acc.username}
password=${acc.password || 'default123'}

[${acc.username}]
type=aor
max_contacts=2
qualify_frequency=30
remove_existing=yes
`;
  });

  fs.writeFileSync('/etc/asterisk/pjsip.conf', config);
};

// 🔁 Helper: Reload Asterisk
const reloadAsterisk = () => {
  exec('asterisk -rx "pjsip reload"', (err, stdout, stderr) => {
    if (err) console.error('Asterisk reload failed:', err.message);
    else console.log('Asterisk reloaded successfully');
  });
};

// 🚀 Create SIP account
const createSipAccount = async (req, res) => {
  try {
    const { username, callerId, password } = req.body;

    if (!username || !callerId) {
      return res.status(400).json({ error: 'Username and Caller ID are required' });
    }

    const newAccount = new SipAccount({ username, callerId, password });
    await newAccount.save();

    await generatePJSIPConfig();
    reloadAsterisk();

    res.status(201).json({ message: 'SIP account created and Asterisk reloaded', account: newAccount });
  } catch (error) {
    console.error('Error creating SIP account:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 📥 Get all SIP accounts
const getAllSipAccounts = async (req, res) => {
  try {
    const accounts = await SipAccount.find();
    res.status(200).json(accounts);
  } catch (error) {
    console.error('Error fetching SIP accounts:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 🔍 Get SIP account by ID
const getSipAccountById = async (req, res) => {
  try {
    const account = await SipAccount.findById(req.params.id);
    if (!account) return res.status(404).json({ error: 'SIP account not found' });
    res.status(200).json(account);
  } catch (error) {
    console.error('Error fetching SIP account:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ❌ Delete SIP account
const deleteSipAccount = async (req, res) => {
  try {
    const deleted = await SipAccount.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'SIP account not found' });

    await generatePJSIPConfig(); // regenerate config
    reloadAsterisk(); // reload Asterisk

    res.status(200).json({ message: 'SIP account deleted and config updated', account: deleted });
  } catch (error) {
    console.error('Error deleting SIP account:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createSipAccount,
  getAllSipAccounts,
  getSipAccountById,
  deleteSipAccount
};