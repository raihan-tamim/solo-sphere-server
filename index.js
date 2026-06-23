require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;


const corsOptions = {
  origin: ['http://localhost:5173', 'http://localhost:3000'], // Allowed domains
  methods: ['GET', 'POST', 'PUT', 'DELETE'],                     // Allowed methods
  allowedHeaders: ['Content-Type', 'Authorization'],             // Allowed headers
  credentials: true,                                             // Allow cookies
  maxAge: 600                                                    // Cache preflight for 10 mins
};
app.use(cors())
app.use(express.json())

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.zpo0gt0.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});


async function run() {
    try {
        const database = client.db('soloSphereDB');
        const jobsCollection = database.collection('allJobs');
        const myBidsCollection = database.collection('allBids');

        // users api

        // all jobs related api
        app.get('/jobs', async (req, res) => {
            const email = req.query.email;
            const limit = parseInt(req.query.limit)
            const page = parseInt(req.query.page)
            const searchText = req.query.search
            const category = req.query.category;
            const sortOrder = req.query.sort

            const query = {}
            if(email){
                query.email = email
            }
            
            if(searchText){
                query.jobTitle = { $regex: searchText, $options: 'i'}
            }
            if(category){
                query.category = category
            }
            const sort = {}
            if(sortOrder === 'asc'){
                sort.min_price = 1
            }
            if(sortOrder === 'desc'){
                sort.min_price = -1
            }
            const skip = (page-1) * limit
            const result = await jobsCollection.find(query)
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .toArray();
            res.send(result);
        })

        app.get('/jobsCount', async(req, res)=>{
            const count = await jobsCollection.estimatedDocumentCount();
            res.send(count)
        })

        app.get('/jobs/:id', async(req, res)=>{
            const query = {_id: new ObjectId(req.params.id)}
            const result = await jobsCollection.findOne(query)
            res.send(result)
        })

        app.post('/jobs', async(req, res)=>{
            const job = req.body;
            const result = await jobsCollection.insertOne(job);
            res.send(result)
        })

        app.put('/jobs/:id', async(req, res)=>{
            const updateInfo = req.body
            const query = {_id: new ObjectId(req.params.id)}
            const update = {
                $set: updateInfo
            }
            const result = await jobsCollection.updateOne(query, update);
            res.send(result)
        })

        app.delete('/jobs/:id', async(req, res)=>{
            const query = {_id: new ObjectId(req.params.id)}
            const result = await jobsCollection.deleteOne(query);
            res.send(result);
        })

        // all bids related api
        app.get('/bids', async (req, res) => {
            const email = req.query.email;
            const buyer_email = req.query.buyer_email;
            const query = {};
            if(email){
                query.bidder_email = email
            }
            if(buyer_email){
                query.buyer_email = buyer_email
            }
            const result = await myBidsCollection.find(query).toArray();
            res.send(result);
        })

        app.post('/bids', async(req, res)=>{
            const bidInfo = req.body;
            // checks duplicate bids
            const existBid = await myBidsCollection.findOne({
                bidder_email: bidInfo.bidder_email,
                jobId: bidInfo.jobId
            })
            if(existBid){
                return res.status(400).send({
            message: "You have already bid on this job."
        })}
        // stop user to bidding his own job
        const job = await jobsCollection.findOne({_id: new ObjectId(bidInfo.jobId)})
        if(job.email=== bidInfo.bidder_email){
            return res.status(400).send({
            message: "You cannot bid on your own job."
        });
        }
            const result = await myBidsCollection.insertOne(req.body);
            res.send(result);
        })

        app.patch('/bids/:id', async(req, res)=>{
            const statusInfo = req.body
            const query = {_id: new ObjectId(req.params.id)}
            const update = {
                $set: {
                    status: statusInfo.status
                }
            }
            const result = await myBidsCollection.updateOne(query, update)
            res.send(result)
        })


        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error

    }
}
run().catch(console.dir);

app.get('/', (req, res) => {
    res.send('Hello solo sphere!');
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});