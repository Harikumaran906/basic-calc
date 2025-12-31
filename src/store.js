import { createStore } from "redux";
import calculator from "./calculator";

// basic redux store. no middleware. no toolkit. just simple.
const store = createStore(calculator);

export default store;
