export default {
    namespace:'counter',
    state:0,
    reducers:{
        incress:(state,action)=>{
            console.log(action)
            return state + 1;
        },
        dincress:(state,action)=>{
            console.log(action)
            return state - 1;
        },
        add:function(state,{payload}){
            return state + payload;
        }
    },
    effects:{
        *asyncIncress(action,{call,put}){
            console.log(arguments)
            yield call(delay,2000);
            yield put({type:"incress"});
        },
        *asyncDincress(action,{call,put}){
            yield call(delay,2000);
            yield put({type:"dincress"});
        }
    },
    subscriptions:{
        resizeIncress:function({dispatch}){
            console.log(arguments)
            window.onresize = function(){
                dispatch({type:'incress'})
            }
        }
    }
}

function delay(duration){
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            resolve();
        }, duration);
    })
}