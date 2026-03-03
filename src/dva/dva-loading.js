const namespace = "loading";
const SHOW = "@DVA/SHOW-LOADING";
const HIDE = "@DVA/HIDE-LOADING";
const initState = {
    global:false,
    models:{},
    effects:{}
}

function reducer(state = initState,{type,payload}){
    const {namespace,actionType} = payload || {};
    switch (type) {
        case SHOW:
            return {
                global:true,
                models:{
                    ...state.models,
                    [namespace]:true
                },
                effects:{
                    ...state.effects,
                    [actionType]:true
                }
            }
        case HIDE:
            const models = {
                ...state.models,
                [namespace]:false,
            }
            const effects = {
                ...state.effects,
                [actionType]:false
            }
            //只要有一个为true就为true
            const global = Object.keys(models).some(key=>models[key])
            return {
                global,
                models,
                effects
            };
        default:
            return state;
    }
}

//{type："@DVA/SHOW-LOADING",payload:{namespace:'counter',actionType:'counter.'}}

function onEffect(oldEffect,sagaEffects,model,actionType){
    return function*(action){
        yield sagaEffects.put({type:SHOW,payload:{
            namespace:model.namespace,
            actionType
        }})
        //执行旧的
        yield oldEffect(action);
        yield sagaEffects.put({type:HIDE,payload:{
            namespace:model.namespace,
            actionType
        }})
    }
}

export default function(){
    return {
        extranReducers:{
            [namespace]:reducer
        },
        onEffect
    }
}