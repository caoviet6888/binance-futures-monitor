import unittest,tempfile,json
from pathlib import Path
from unittest.mock import patch
from types import SimpleNamespace
from bot14_scan import scan
from bot14_capture import capture

class Bot14Tests(unittest.TestCase):
    def test_missing_market_data(self):
        with patch("bot14_scan.fetch_api",side_effect=OSError("offline")),patch("bot14_scan.time.sleep"):
            r=scan("SEED",symbols=["BTCUSDT"])
        self.assertEqual(r["signals"],[])
        self.assertEqual(r["results"][0]["report"]["directions"]["LONG"]["status"],"abstain_missing_data")
    def test_capture_memory(self):
        item=dict(symbol="BTCUSDT",interval="30m",open_time=0,observed_at=900000,elapsed=.5,price=100,preview_features=[0.]*14,status="provisional")
        def fake(args,**kwargs):
            Path(args[-1]).write_text(json.dumps({"items":[item]}))
            return SimpleNamespace(returncode=0)
        with tempfile.TemporaryDirectory() as tmp,patch("bot14_capture.scan",return_value={"signals":[],"results":[]}),patch("bot14_capture.subprocess.run",side_effect=fake):
            out=capture(tmp,"SEED")
            d=json.loads(out.read_text())
            self.assertEqual(d["memory"]["observations"],1)
            self.assertEqual(d["reports"]["status"]["steps"]["memory"]["inserted"],1)
            self.assertEqual(d["execution"],"disabled")
            self.assertEqual(d["reports"]["preview"]["items"][0]["status"],"provisional")
            self.assertEqual(json.loads(capture(tmp,"SEED").read_text())["memory"]["observations"],1)
if __name__=="__main__": unittest.main()
