import unittest
from unittest.mock import patch
from wave_transition import describe,KEYS
class Test(unittest.TestCase):
    def test_transition(self):
        def e(t,start,v):
            return dict(observed_at=t,wave_start=start,direction="LONG",features={k:v for k in KEYS})
        rows=[e(1,1,0.),e(2,1,1.),e(3,3,2.)]
        with patch("wave_transition.observations",return_value=iter(rows)):
            full=list(describe([],2))
        with patch("wave_transition.observations",return_value=iter(rows[:2])):
            prefix=list(describe([],2))
        self.assertEqual(full[:2],prefix)
        self.assertEqual(full[1]["features"]["depth_rank_change"],1.)
        self.assertEqual(full[2]["features"]["depth_rank_change"],0.)
        self.assertEqual(len(full[1]["features"]),37)
    def test_missing_warmup(self):
        f={k:0. for k in KEYS}
        missing=dict(f,depth_rank=None)
        rows=[dict(observed_at=1,wave_start=1,direction="LONG",features=missing),dict(observed_at=2,wave_start=1,direction="LONG",features=f)]
        with patch("wave_transition.observations",return_value=iter(rows)):
            out=list(describe([],2))
        self.assertEqual(len(out),1)
        self.assertEqual(out[0]["features"]["depth_rank_change"],0.)
if __name__=="__main__":unittest.main()
