import unittest,sqlite3,tempfile
from pathlib import Path
from unittest.mock import patch
from replay_pipeline import run
from paper_trade import replay
from paper_feedback import connect,ingest,summarize
from pnl_evaluation import evaluate
from pnl_compare import compare
from telegram_report import render,notify

class V4(unittest.TestCase):
    def test_empty_pipeline(self):
        signals,paper=run({"symbols":{}})
        self.assertEqual(signals,[])
        self.assertEqual(paper["equity"],1000)
    def test_feedback_and_notification(self):
        step=900000
        rows=[[i*step,100,104,96,100,100,(i+1)*step-1,0,0,0,0,0] for i in range(12)]
        s=dict(symbol="TEST",interval="15m",direction="LONG",asof=0,atr=1,status="research_candidate",model="BASE")
        paper=replay([s],{"TEST/15m":rows})
        with tempfile.TemporaryDirectory() as tmp:
            with connect(Path(tmp)/"feedback.db") as db:
                self.assertEqual(ingest(db,paper)["inserted"],1)
                self.assertEqual(ingest(db,paper)["inserted"],0)
                self.assertEqual(summarize(db)[0]["count"],1)
            self.assertEqual(evaluate(paper)["report"]["BASE"]["status"],"insufficient_data")
            with sqlite3.connect(":memory:") as db, patch("telegram_report.urlopen") as network:
                self.assertEqual(notify(render(paper),db)["status"],"dry_run")
                network.assert_not_called()
    def test_comparison(self):
        paper=replay([],{},capital=1000)
        v=dict(dataset_id="test",holdout_start=100,holdout_end=200,frozen_at=99,settings={},paper=paper)
        data=dict(dataset_id="test",holdout_start=100,holdout_end=200,baseline="base",variants={"base":v,"new":dict(v)})
        self.assertEqual(compare(data)["report"]["new"]["status"],"unconfirmed")
        data["variants"]["new"]["frozen_at"]=100
        with self.assertRaises(ValueError): compare(data)
if __name__=="__main__": unittest.main()
