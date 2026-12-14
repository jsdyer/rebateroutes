import copy,json,sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from rebatehub import ROOT,project,validate

class RebateHubTest(unittest.TestCase):
 def setUp(self):
  self.data=json.loads((ROOT/'rebatehub.json').read_text())
  validate(self.data)
 def test_status_agrees(self):
  status=json.loads((ROOT/'rebate-status.json').read_text())
  self.assertEqual(status['edition'],self.data['updatedAt'])
  self.assertEqual(status['count'],len(self.data['programs']))
 def test_history_persists(self):
  first=project(self.data)
  news=self.data['programs'][0]
  news['status']='closed' if news['status']!='closed' else 'open'
  news['requiresPreapproval']=None
  changes=project(self.data,first)
  self.assertIn('Intake',changes['changes'][news['id']])
  self.assertEqual(project(self.data,changes)['changes'],changes['changes'])
 def test_rejects_link_change_and_incomplete_inputs(self):
  bad=copy.deepcopy(self.data)
  bad['programs'][0]['officialUrl']='javascript:void(0)'
  with self.assertRaises(ValueError):validate(bad)
  self.data['programs'].pop()
  with self.assertRaises(ValueError):validate(self.data)
