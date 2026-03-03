import { combineReducers } from "redux";
import isLogin from './login/reducer'
import history from "../../history";
import { connectRouter } from "connected-react-router";
export default combineReducers({
    isLogin,
    router:connectRouter(history)
})