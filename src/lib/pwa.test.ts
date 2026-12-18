import {describe,it,expect} from 'vitest';
import {refusesOfflineWorker} from './pwa-policy';
describe('offline registration safety',()=>{
 it('never registers in development, embedded previews or disabled sessions',()=>{
  expect(refusesOfflineWorker('keep-voice.com',false,false,false)).toBe(true);
  expect(refusesOfflineWorker('keep-voice.com',true,true,false)).toBe(true);
  expect(refusesOfflineWorker('keep-voice.com',true,false,true)).toBe(true);
 });
 it('excludes Lovable preview hosts but keeps the published custom domain eligible',()=>{
  expect(refusesOfflineWorker('id-preview--d19c4853.lovable.app',true,false,false)).toBe(true);
  expect(refusesOfflineWorker('project--d19c4853-dev.lovable.app',true,false,false)).toBe(true);
  expect(refusesOfflineWorker('keep-voice.com',true,false,false)).toBe(false);
 });
});
