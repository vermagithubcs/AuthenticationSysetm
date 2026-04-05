const app = require('./src/app.js');
const PORT = 3000;
app.listen(PORT,()=>{
    console.log(`Server is running now on ${PORT}`)
})