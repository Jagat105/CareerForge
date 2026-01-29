import express from "express";
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import methodOverride from "method-override";



const app = express();
const port = 8080;



const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, "data.json");
const jobs = JSON.parse(fs.readFileSync(dataPath, "utf-8"));



app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));



app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));



app.get("/jobs", (req, res) => {
    res.render("jobs", {jobs});
});


app.get("/jobs/new", (req, res) => {
    res.render("new");
})


app.get("/jobs/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const job = jobs.find((j) =>  j.id === id);
    if(!job){
        return res.status(404).send("Job not found");
    };
    res.render("view", {job});
});


app.get("/jobs/:id/edit", (req, res) => {
    const id = parseInt(req.params.id);
    const job = jobs.find((j) => j.id === id);
    if(!job){
        return res.status(404).send("Job not found");
    }
    res.render("edit", {job}); 
});


app.post("/jobs", (req, res) => {
    let lastId = jobs.length? jobs[jobs.length -1].id : 0;
    let id = lastId + 1;
    const skills = req.body.skills? req.body.skills.split(",").map((s) => s.trim()) : [];
    const newData = {id, ...req.body, skills};
    jobs.push(newData);
    res.redirect("/jobs");
});


app.patch("/jobs/:id", (req, res) => {
    const id = parseInt(req.params.id);
    let index = jobs.findIndex((u) => u.id === id);
    if(index === -1){
        return res.status(404).send("Job not found");
    };
    if(req.body.skills){
        req.body.skills = req.body.skills.split(",").map(s => s.trim());
    };
    jobs[index] = {...jobs[index], ...req.body};
    res.redirect(`/jobs/${id}`);
});


app.delete("/jobs/:id", (req, res) => {
    const id = parseInt(req.params.id);
    let index = jobs.findIndex((u) => u.id === id);
    if(index === -1){
        return res.status(404).send("Job not found");
    };
    jobs.splice(index, 1);
    res.redirect("/jobs");
});


app.use("/", (req, res) => {
    res.status(404).send("Page not found");
})


app.listen(port, () => {
    console.log(`Listening port on ${port}`);
});