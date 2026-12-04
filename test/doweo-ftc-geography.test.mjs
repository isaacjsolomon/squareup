import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../functions/api/ftc-directory.js',import.meta.url),'utf8');
const {countryName,teamGeography,geographyOptions}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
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
