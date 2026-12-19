"""Deterministic offline integration test; no external network."""
import tempfile,unittest,json
from pathlib import Path
from unittest.mock import patch
from memory import connect,ingest
from tracking import resolve
from retrain import evaluate
from patterns import describe
from train import extract

class Pipeline(unittest.TestCase):
    def test_pipeline(self):
        step=1800000; o=100*step
        def row(i):
            t=o+i*step
            return [t,100,101,99,100,100,t+step-1,10000,10,55,5500,0]
        rows=[row(i) for i in range(-120,13)]
        w=rows[:120]
        self.assertEqual(len(extract(w)),14)
        self.assertIn("M01_v_recovery",describe(w))
        item=dict(symbol="TESTUSDT",interval="30m",open_time=o,observed_at=o+step//4,elapsed=.25,price=100,status="provisional",preview_features=extract(w))
        with tempfile.TemporaryDirectory() as tmp:
            with connect(Path(tmp)/"test.sqlite") as db:
                self.assertEqual(ingest(db,[item,item])["inserted"],1)
                with patch("tracking.fetch",return_value=rows):
                    self.assertEqual(resolve(db,o+14*step)["resolved"],2)
                    self.assertEqual(resolve(db,o+14*step)["resolved"],0)
                self.assertEqual(db.execute("SELECT COUNT(*) FROM outcomes").fetchone()[0],2)
        self.assertEqual(evaluate([])["status"],"insufficient_data")
if __name__=="__main__": unittest.main()
