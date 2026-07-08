const mongoose = require("mongoose");

mongoose.connect(
  "mongodb+srv://internshala:Intern12345@cluster0.v4fiscf.mongodb.net/internshala?retryWrites=true&w=majority"
)
.then(() => {
  console.log("CONNECTED");
  process.exit(0);
})
.catch(err => {
  console.error(err);
});