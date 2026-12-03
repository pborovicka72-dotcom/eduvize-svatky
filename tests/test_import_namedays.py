import importlib.util,datetime,json,unittest,copy,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("importer",ROOT/"scripts/import_namedays.py")
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
sys.path.insert(0,str(ROOT/"scripts"))
from enrich_namedays import enrich,read_birthminder,read_beda
class ImportTest(unittest.TestCase):
 def test_complete_and_separate(self):
  records={(datetime.date(2024,1,1)+datetime.timedelta(days=i)).strftime("%m-%d"):["Test"] for i in range(366)}
  entry={"nameday":"old","holidays":[{"name":"A separate event"}]}
  module.apply({"cz":{"2026-11-02":entry}},records,"https://example.test")
  self.assertEqual(entry["nameday"],"Test");self.assertEqual(entry["holidays"],[{"name":"A separate event"}])
 def test_incomplete_rejected(self):
  with self.assertRaises(ValueError):module.validate({"11-02":["Test"]})
 def test_invalid_rejected(self):
  records={(datetime.date(2024,1,1)+datetime.timedelta(days=i)).strftime("%m-%d"):[] for i in range(366)}
  records["11-02"]="not a list"
  with self.assertRaises(ValueError):module.validate(records)
 def test_test_calendar_rebuild_keeps_all_names(self):
  calendar=json.loads((ROOT/"calendar.json").read_text())
  primary=json.loads((ROOT/"data/namedays-cz.json").read_text())["days"]
  year,beda=read_beda(ROOT/"data/namedays-cz-beda.json")
  result,_=enrich(module.apply(copy.deepcopy(calendar),primary,module.BASE),primary,
                  read_birthminder(ROOT/"data/namedays-cz-verified.tsv"),year,beda)
  for day in calendar["cz"]:
   self.assertEqual(result["cz"][day]["nameday"],calendar["cz"][day]["nameday"],day)
  self.assertEqual(result["cz"]["2026-02-02"]["nameday"], "Nela")
  self.assertEqual([event["name"] for event in result["cz"]["2026-02-02"]["holidays"]], ["Hromnice"])
if __name__=="__main__":unittest.main()
