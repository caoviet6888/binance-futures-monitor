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
if __name__=="__main__":unittest.main()
