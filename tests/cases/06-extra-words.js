// extra words (supplementary, "navíc"): the 6th field of a word is 'm' (a word of the course), 'p' (a proper noun) or 's' (extra)
const assert=require('node:assert/strict'),vm=require('vm');
const {read}=require('../lib/scripts');
const CIN1=vm.runInNewContext(read('js/data-cin1.js')+';DATA_CIN1');

module.exports=[
['Chinese 1: every word is marked m, p or s; the extra words are the two "How About You?" words of Lesson 10',()=>{
  const bad=[...CIN1.wd.filter(w=>!['m','p','s'].includes(w[5])).map(w=>w[1])];   // (copied: arrays made inside the vm have another prototype)assert.deepEqual(bad,[],'unknown kind: '+bad.join(' '));
  const xs=[...CIN1.wd.filter(w=>w[5]==='s').map(w=>w[0]+' '+w[1]+' '+w[2])].sort();
  assert.deepEqual(xs,['10 骑摩托车 qí mótuōchē','10 骑自行车 qí zìxíngchē']);
}]];
