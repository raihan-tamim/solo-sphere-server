##1.comment await commands outside api methods for solving gateway timeout error
//comment following commands

await client.db("admin").command({ ping: 1 });
at the top level can cause Vercel serverless cold-start delays because it runs during module initialization.


##2.Mongodb whitelist
 Atlas → Network Access → Add IP Address → 0.0.0.0/0 (allow all) 

For development only:
0.0.0.0/0

For production:
Allow only your deployment provider IPs if possible.

###3. create vercel.json file for configuring server
{
  "version": 2,
  "builds": [
    {
      "src": "index.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "index.js",
      "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
    }
  ]
}

##4.install vercel
npm install -g vercel

##5. Add start script check
Before deployment: package.json

"scripts": {
  "start": "node index.js"
}
Vercel needs the entry point.

##6. Create an account using email/ github in vercel

and then in the command line of your computer now: vercel login

vercel login


##7. Deploy to Vercel
vercel
vercel --prod
- After completed the deployment . click on inspect link and copy the production domain
Terminal Questions ? Set up and deploy? → Yes ? Which scope? → Select Your account ? Link to existing project? → No ? What's your project's name? → my-app-backend ? In which directory is your code located? → ./ ? Want to override the settings? → No

Setup your environment variables in vercel

Vercel Dashboard
→ Project
→ Settings
→ Environment Variables
→ Add

Example:

MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
NODE_ENV=production
