require("dotenv").config();
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const ErrorEntry = require("./models/ErrorEntry");

const errors = [
  // ---------- JavaScript ----------
  {
    message: "Cannot read properties of undefined (reading 'name')",
    category: "JavaScript",
    meaning: "You tried to use a property of a value that is undefined.",
    causes: ["The variable was never assigned", "The data has not loaded yet"],
    fix: "Check that the value exists first, or use optional chaining.",
    example: "const name = user?.name;",
  },
  {
    message: "ReferenceError: x is not defined",
    category: "JavaScript",
    meaning: "You used a variable that does not exist in the current scope.",
    causes: ["A typo in the variable name", "The variable was declared in another scope", "A missing import"],
    fix: "Declare the variable before using it and check its spelling.",
    example: "const total = 10;\nconsole.log(total);",
  },
  {
    message: "TypeError: x is not a function",
    category: "JavaScript",
    meaning: "You tried to call something that is not a function.",
    causes: ["The value is undefined or an object", "A wrong method name", "A wrong import"],
    fix: "Log typeof x to see what it really is, then fix the name or the import.",
    example: "console.log(typeof myFunction);",
  },
  {
    message: "SyntaxError: Unexpected token '<' in JSON at position 0",
    category: "JavaScript",
    meaning: "The code tried to read JSON but received HTML, often an error page.",
    causes: ["A wrong API URL", "The server returned a 404 page", "The backend is not running"],
    fix: "Check the URL and the response status before reading the JSON.",
    example: "const res = await fetch('/api/errors');\nif (!res.ok) throw new Error(res.status);\nconst data = await res.json();",
  },
  {
    message: "TypeError: Assignment to constant variable.",
    category: "JavaScript",
    meaning: "You tried to give a new value to a variable declared with const.",
    causes: ["Reassigning a const variable", "Using const when the value must change"],
    fix: "Use let for values that change.",
    example: "let count = 0;\ncount = 1;",
  },

  // ---------- React ----------
  {
    message: "Too many re-renders. React limits the number of renders to prevent an infinite loop.",
    category: "React",
    meaning: "A component keeps updating its own state while it renders.",
    causes: ["Calling setState directly in the component body", "Writing onClick={setCount(1)} instead of a function"],
    fix: "Call state setters inside event handlers or effects, not during render.",
    example: "<button onClick={() => setCount(1)}>Add</button>",
  },
  {
    message: "Warning: Each child in a list should have a unique 'key' prop.",
    category: "React",
    meaning: "React needs a stable key on each list item to track changes.",
    causes: ["Rendering a list with map() and no key", "Using the same key for several items"],
    fix: "Add a unique key, such as the item id, to each element in the list.",
    example: "items.map((item) => <li key={item.id}>{item.name}</li>)",
  },
  {
    message: "Objects are not valid as a React child",
    category: "React",
    meaning: "You tried to render a plain object directly in JSX.",
    causes: ["Putting an object inside curly braces", "Rendering the API response without picking a field"],
    fix: "Render a property of the object, or use map() for arrays.",
    example: "<p>{user.name}</p>",
  },
  {
    message: "Invalid hook call. Hooks can only be called inside of the body of a function component.",
    category: "React",
    meaning: "A hook was used somewhere React does not allow it.",
    causes: ["Calling a hook inside a loop, condition or normal function", "Two copies of React in the project"],
    fix: "Call hooks only at the top level of a function component.",
    example: "function App() {\n  const [count, setCount] = useState(0);\n  return <p>{count}</p>;\n}",
  },
  {
    message: "Cannot update a component while rendering a different component",
    category: "React",
    meaning: "A child component tried to change the state of another component during its render.",
    causes: ["Calling a parent's setState inside a child's render body"],
    fix: "Move the update into an event handler or a useEffect.",
    example: "useEffect(() => {\n  setParentValue(value);\n}, [value]);",
  },

  // ---------- Node ----------
  {
    message: "Error: Cannot find module 'express'",
    category: "Node",
    meaning: "Node could not find the package or file you tried to require.",
    causes: ["The package is not installed", "You are in the wrong folder", "A wrong file path"],
    fix: "Run npm install in the folder that has package.json.",
    example: "npm install express",
  },
  {
    message: "Error: listen EADDRINUSE: address already in use :::5000",
    category: "Node",
    meaning: "Another program is already using the port your server wants.",
    causes: ["The server is already running in another terminal", "Another app uses port 5000"],
    fix: "Stop the other process, or run the server on a different port.",
    example: "const PORT = process.env.PORT || 5001;",
  },
  {
    message: "Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client",
    category: "Node",
    meaning: "Your route tried to send a second response to the same request.",
    causes: ["Missing return after res.send() or res.json()", "Calling res twice in one route"],
    fix: "Return right after sending a response.",
    example: "if (!entry) return res.status(404).json({ message: 'Not found' });",
  },
  {
    message: "SyntaxError: Cannot use import statement outside a module",
    category: "Node",
    meaning: "Your file uses import, but Node is treating it as a CommonJS file.",
    causes: ["Mixing import and require in one project", "package.json has no \"type\": \"module\""],
    fix: "Use require(), or set \"type\": \"module\" in package.json and use import everywhere.",
    example: "const express = require('express');",
  },
  {
    message: "No 'Access-Control-Allow-Origin' header is present on the requested resource",
    category: "Node",
    meaning: "The browser blocked the request because the server did not allow your frontend's origin (CORS).",
    causes: ["CORS is not set up on the backend", "The frontend runs on a different port"],
    fix: "Install the cors package and enable it in Express.",
    example: "const cors = require('cors');\napp.use(cors());",
  },

  // ---------- MongoDB ----------
  {
    message: "MongoServerError: E11000 duplicate key error collection",
    category: "MongoDB",
    meaning: "You tried to save a value that must be unique, but it already exists.",
    causes: ["Inserting a document with a repeated unique field, such as an email"],
    fix: "Use a different value, or catch error code 11000 and show a clear message.",
    example: "if (err.code === 11000) {\n  return res.status(400).json({ message: 'Already exists' });\n}",
  },
  {
    message: "querySrv ECONNREFUSED _mongodb._tcp.cluster0.xxxxx.mongodb.net",
    category: "MongoDB",
    meaning: "Node could not look up your Atlas cluster address because the DNS lookup failed.",
    causes: ["The router or network DNS blocks the SRV lookup"],
    fix: "Set a public DNS in Node, or use the non-SRV connection string from Atlas.",
    example: "const dns = require('dns');\ndns.setServers(['8.8.8.8', '1.1.1.1']);",
  },
  {
    message: "MongoServerError: bad auth : Authentication failed.",
    category: "MongoDB",
    meaning: "Atlas rejected the database username or password.",
    causes: ["A wrong username or password in MONGO_URI", "A special character in the password that is not encoded"],
    fix: "Check the database user in Atlas, and keep the password to letters and numbers.",
    example: "MONGO_URI=mongodb+srv://user:password123@cluster0.xxxxx.mongodb.net/errordictionary",
  },
  {
    message: "ValidationError: Path `fix` is required.",
    category: "MongoDB",
    meaning: "A required field in your Mongoose schema was missing when saving.",
    causes: ["The field was left out of the data", "The field name has a typo"],
    fix: "Send every required field, or remove required from the schema if it is optional.",
    example: "await ErrorEntry.create({\n  message: 'Example',\n  category: 'Node',\n  meaning: 'Example meaning',\n  fix: 'Example fix',\n});",
  },
  {
    message: "CastError: Cast to ObjectId failed for value \"abc\"",
    category: "MongoDB",
    meaning: "The id you sent is not a valid MongoDB ObjectId.",
    causes: ["A wrong or incomplete id in the URL", "Passing a normal word or number as the id"],
    fix: "Check the id with mongoose.isValidObjectId before querying.",
    example: "if (!mongoose.isValidObjectId(id)) {\n  return res.status(400).json({ message: 'Invalid id' });\n}",
  },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await ErrorEntry.deleteMany();
  await ErrorEntry.insertMany(errors.map((e) => ({ ...e, status: "approved" })));
  console.log("Seeded " + errors.length + " errors");
  await mongoose.disconnect();
};

seed();