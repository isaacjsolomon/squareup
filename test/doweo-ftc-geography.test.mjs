import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../functions/api/ftc-directory.js',import.meta.url),'utf8');
const {countryName,teamGeography,geographyOptions,eventMatchesSearch,eventTypeOptions}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('country aliases have a consistent event-filter value',()=>{
 assert.equal(countryName('USA'),'United States');
 assert.equal(countryName('US'),'United States');
 assert.equal(countryName('United States'),'United States');
 assert.equal(countryName('GB'),'United Kingdom');
});
test('worldwide filters include other teams, previous-season events and registered teams without events',()=>{
 const current=[{country:'USA',region:'USNYNY',type:'Qualifier'}];
 const global=[{country:'Canada',region:'CAON',type:'Championship'},{country:'United States',region:'USNYNY',type:'Qualifier'}];
 const supplement=geographyOptions([[{country:'Brazil',region:'BR',type:'Qualifier'}]],[{regions:['USCA','USNYNY']}]);
 const registered=teamGeography({teams:[{country:'Japan',homeRegion:'JP'},{country:'USA',homeRegion:'USNYNY'}]});
 const actual=geographyOptions([current,global],[supplement,registered]);
 assert.deepEqual(actual.countries,['Brazil','Canada','Japan','United States']);
 assert.deepEqual(actual.regions,['BR','CAON','JP','USCA','USNYNY']);
 assert.deepEqual(actual.types,['Championship','Qualifier']);
});

test('New York includes NYC qualifiers and meets with NY state abbreviations',()=>{
 assert.equal(eventMatchesSearch({name:'NYC Qualifier 8',country:'USA',state:'NY',region:'USNYNY'},'New York'),true);
 assert.equal(eventMatchesSearch({name:'Ravena Qualifier',country:'USA',state:'NY'},'New York'),true);
 assert.equal(eventMatchesSearch({name:'League Meet',country:'USA',state:'NY'},'New York'),true);
 assert.equal(eventMatchesSearch({name:'Qualifier',country:'USA',state:'NJ'},'New York'),false);
 assert.equal(eventMatchesSearch({name:'Meet',country:'Canada',state:'ON'},'Ontario'),true);
});
test('all worldwide scheduled types are retained, independently of the current team',()=>{
 const world=[{type:'Qualifier'},{type:'League Meet'},{type:'Championship'},{type:'Non-Advancement'},{type:'New Official Type'},{type:'qualifier'}];
 assert.deepEqual(eventTypeOptions(world,['League Tournament']),['Championship','League Meet','League Tournament','New Official Type','Non-Advancement','Qualifier']);
});
