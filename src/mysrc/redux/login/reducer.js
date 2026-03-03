import { actionTypes } from "./actions";

export default function(state = false,action){
    switch (action.type) {
        case actionTypes.IS_LOGIN:
            console.log('该reducer还是会执行')
            return action.payload
        default:
            return state;
    }
}