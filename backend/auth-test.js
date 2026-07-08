const mongoose = require("mongoose");

mongoose.connect(
  "mongodb://internshala:Intern12345@ac-mxoz6ep-shard-00-00.v4fiscf.mongodb.net:27017,ac-mxoz6ep-shard-00-01.v4fiscf.mongodb.net:27017,ac-mxoz6ep-shard-00-02.v4fiscf.mongodb.net:27017/admin?ssl=true&replicaSet=atlas-65y2t6-shard-0&authSource=admin"
)
.then(() => {
  console.log("CONNECTED");
  process.exit(0);
})
.catch(err => {
  console.error(err);
  process.exit(1);
});