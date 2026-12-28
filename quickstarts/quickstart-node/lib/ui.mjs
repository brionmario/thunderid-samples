import pc from 'picocolors';

const WIDTH = 64;
const GUIDE_URL = 'https://thunderid.dev/docs/next/getting-started/connect-your-application/node/';

const print = (text = '') => console.log(text ? `  ${text}` : '');
const rule = () => print(pc.dim('─'.repeat(WIDTH)));

// A label on the left and its value beside it, like the rows of the web quickstarts.
const row = (label, value) => print(`${pc.dim(label.padEnd(12))}${value}`);

export function printIntro() {
  print();
  print(`${pc.inverse(pc.bold(' A '))}  ${pc.bold('ACME Inventory')}  ${pc.dim('Node.js service')}`);
  print();
  print('A service that signs in as itself, with no user and no browser.');
  print();
}

export function printConfigNeeded(missingEnvVars) {
  print(pc.bold('Two steps to finish the setup.'));
  print();
  print(pc.dim('Not set yet'));
  rule();
  missingEnvVars.forEach((key) => print(pc.red(key)));
  rule();
  print();
  print(`${pc.bold('1')}  Copy ${pc.bold('.env.example')} to ${pc.bold('.env')} and fill in your application's credentials.`);
  print(`${pc.bold('2')}  Run ${pc.bold('npm start')} again.`);
  print();
  row('Setup guide', pc.underline(GUIDE_URL));
  print();
}

export function printAuthenticated({baseUrl, clientId, scope}) {
  print(`${pc.green('●')} ${pc.bold('AUTHENTICATED')}  ${pc.dim('client_credentials grant')}`);
  rule();
  row('base URL', baseUrl);
  row('client ID', clientId);
  row('scope', scope || pc.dim('none requested'));
  print();
}

export function printInventory(rows) {
  print(pc.dim('Inventory'));
  rule();
  rows.forEach(({sku, name, stock, error}) => {
    const label = pc.bold(sku.padEnd(12));
    if (error) return print(`${label}${pc.red(error)}`);
    return print(`${label}${name.padEnd(28)}${stock > 0 ? pc.green(`${stock} in stock`) : pc.yellow('out of stock')}`);
  });
  rule();
  print();
}
