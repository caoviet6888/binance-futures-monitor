import unittest,tempfile
from pathlib import Path
from memory import connect,ingest
from export_samples import export
from model_registry import connect as registry,register,select_research
from scoring import WEIGHTS
from discovery import discover
from weight_optimizer import evaluate
from paper_trade import replay
from multiframe import evaluate as mtf

class Integrated(unittest.TestCase):
    def test_memory_export(self):
        with tempfile.TemporaryDirectory() as tmp:
            with connect(Path(tmp)/"memory.db") as db:
                o=300000000; a=o+450000
                item=dict(symbol="TEST",interval="30m",open_time=o,observed_at=a,elapsed=.25,price=100,status="provisional",preview_features=[0.]*14,components={"LONG":{k:.5 for k in WEIGHTS}})
                self.assertEqual(ingest(db,[item])["inserted"],1)
                db.execute("INSERT INTO outcomes VALUES(?,?,?,?,?,?,?)",("TEST","30m",o,a,"LONG",1,o+13*1800000))
                r=export(db)[0]
                self.assertEqual(r["window_start"],o-119*1800000)
                self.assertEqual(r["label"],1)
                self.assertEqual(r["components"]["flow"],.5)
    def test_research_models(self):
        self.assertEqual(discover([])["status"],"insufficient_data")
        self.assertEqual(evaluate([])["status"],"insufficient_data")
        with tempfile.TemporaryDirectory() as tmp:
            with registry(Path(tmp)/"registry.db") as db:
                report=dict(status="research_only",weights=WEIGHTS,coverage=1.,baseline_mse=.25,challenger_mse=.24,fit=150,test=60)
                v=register(db,"TEST/30m/LONG",report)
                self.assertEqual(v,register(db,"TEST/30m/LONG",report))
                select_research(db,"TEST/30m/LONG",v)
                self.assertEqual(db.execute("SELECT COUNT(*) FROM versions").fetchone()[0],1)
    def test_paper_conservative(self):
        step=1800000
        rows=[[i*step,100,104,96,100,100,(i+1)*step-1,0,0,0,0,0] for i in range(12)]
        s=dict(symbol="TEST",interval="30m",direction="LONG",asof=0,atr=1,status="research_candidate")
        r=replay([s,s],{"TEST/30m":rows})
        self.assertEqual(len(r["trades"]),1)
        self.assertEqual(r["trades"][0]["reason"],"stop_ambiguous")
        self.assertLess(r["pnl"],0)
    def test_mtf_missing(self):
        r=mtf({},1000000)
        self.assertEqual(r["directions"]["LONG"]["status"],"abstain_missing_data")
        self.assertEqual(r["execution"],"disabled")
if __name__=="__main__": unittest.main()
