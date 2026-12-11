const {feedback,credentials,filters,stats}=require('../services/validation');
const sample={customer:'Sample',product:'Phone',category:'Electronics',comment:'Good',rating:5};
test('valid feedback',()=>expect(feedback(sample)).toEqual(sample));
test('invalid rating',()=>expect(()=>feedback({...sample,rating:6})).toThrow());
test('invalid password',()=>expect(()=>credentials({email:'a@example.com',password:'123'})).toThrow());
test('filter rejects operator objects',()=>expect(()=>filters({product:{$ne:''}})).toThrow());
test('calculate sentiment totals',()=>expect(stats([{sentiment:'Positive'},{sentiment:'Pending'}])).toEqual({total:2,Positive:1,Negative:0,Neutral:0,Pending:1}));
