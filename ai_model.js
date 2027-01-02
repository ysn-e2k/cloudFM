/* ISMIR 2025 Spectral Fakeprint AI-Music Detector (MIT, adapted from lofcz/ai-music-detector & Afchar et al.) */
const AI_FP_N = 8192, AI_FP_B0 = 512, AI_FP_DIM = 3585, AI_FP_BIAS = 4.98266935, AI_FP_SCALE = 4.6928666656e-05;
const AI_FP_B64 = "WhvVzgnhzud97nPqSO/x+6HsTuUe3G3W48i043zr3Q/qFFobhQqwDFf8mh3Z/+bppQdYGCAHNQp8+STh4uG66YXpcP3jEXAFexTIEuQa5RGQ64/bq8s3wNi4Qr903KD1WPrWBG4WciA6GmMCJ995zvrqRBS/KRAdH/5q/gjv5Oki89H1ixe6JJYQiQ2a/fX/QP+C9n/mIdxOygvVAuSA8vECWSMTK9URsQem/Cjpc/yOCUYBnuX1DkQk8BrhGDEEv/OuC+n0ePRW6d/RTifDCa3Qa+Ry82Xs496a6l3yUO7lCJ0F5f/u+zX20P0k/2D1efgb8RHt1v1/CUD/V/7ABsHxb+Ge9Y755fwZ/ZH+BQhCFeIQGBR6/lrzRQExBpoRHCEkFmUPaBkgHBweLBAp/yjt1+QC6kPspesk8QDg0e9c9VfmiuOE9OoEMvcU4abelOvH83nvZ+yG8vP5ifZIDLcOUg9gAaQJdQDO/wgLEA6ZAyEA4+619v8B7f6t8prqHPnmCL0V/xLJDLUX2gC/BQIMzwOu9VzZVbcX2Unb8ANkBwYhrR+lGXwgUSCWHcALROtN3EDmDOu3/BsGqvwtBGz33Oea6LjqavOd6lXwnPG8/x0P3BbaHBgavhGuFyIt5ClyEHD2dPSe+ZQBpgYS8yjntvjDDugi2x3wG9wSiAe7BGEFg/sK/wgBAwADAAnrG+G+56HbWeFX42vhqd+J9L74wxEYJfclYiauI7gWKAdzCHn5tuVN6Svzwe5J8G7yz/e95lkAVhdBD44DLPM4/A/+iRThErEPcxVeASDyvOiU4SD9zhL/f80unN+H04rQ6dJs23rir/lhCXkAbvAi5vvoF+x5+FEIARAWDiYYGx65GPYWrQwa/l8G7AVF7OXrH/oO6dHi7O1ADK0zETKXF/T0Q/B59wPzru4M/Jr5GPQiAD8LcgaPAj/0PO1j+Qbx6vJ1Ab8bRyfaJhUStfqJ7b/kYtsz6FTzTvBeAWoeTh0VGpYQwgD+/DsTQBZFEhsFZu6Q5X71pgD/8NDoCuODyR7dqOW4CG3yoOkW7ZDm5wl1DoUK1O/35pTqMuWe17bfQ9IeH89CJu17+KcJhxL+FLYXQxKoFc0YZRZaESwBp/kT9ur4N/2O9NbqweT85Qb1eA7nItQYSSbiGqgSfQqe/tHvROVX6MP7rvyWAvUDdOjk94X5EvmFBS0KiAvlEW8ZPBTXECgQ6QRh+6DxB+oX6ijsvu7a8az82AoFErsbAx6LHQcPfwWb+38J6g52FgALKv7q/C0I5AYF7lHmTexn4bjg3vLRAYMIsAIQBAUCHw4iCxf4cuyg6tjpUu7I+6wTthaOFHkgxSR/AXj6AedN7vZSQPxG5ivitt6f343sbwKhB/8DJP+1+pQF+g46CDAH4PsG9SnogOTK7ET8Bw1rC3v8vPlI9H/szuPR5JHkseIt5rjvRPMb9qf61vyy/C8CHQVy/sD3v+4070LpJviuAnX8Hu4x20jlp+6qAIn/yA7GBj0DdwemCB8JNwXWAb3u1+DK0q3dpOQx7Vvqbelq94D9gADyAYv35/Ds6avng+vC9V/vuugS7c/wZ/nU+BvtJekf5yLwNPjCBaMYjRbkFmIa9xeqECUN9g2D8BIebv123lbvoAI0CmghRi3kL10tkBOpBij4sPfP/pv/QgNF9dPkVuJq6Y7okupM9EQA/QrEAuHzDvtuAUQByPx68rLuNgALCJkFXPKa7cjwY+1q6D7yV//u/ZX7P/bO9gL6M/+jAT0BVv5f7Qz1J/5ABUQN3g/VCsAW1xd+ESgSsifUDnUOhiNBM30vvxfeDtkMrxSeGD8Y0w/3GSoD/wHY+ur3oe2C6m/hbeR+7ETslOci2iTvC+qN7Bb7of9uAUz+MQWvDIsBkOvQ1LL3eSoP51Phquw0+mkM3hl/GzkV+QTv9+DwSfaP+d72yfwOAz4CBgkWDE4DzQDi/WP02uYr6Mriv97C5y38sQN3+2kDqwKPCDH2gfXO84H/wvwn/V8CwPsj/uQA7/1cBN4BLwPw9+DvO/Nv8uL/kQvVB/cGQwbACxMWthUhCj3+k+yf44zkRPGk+4P9l/cY85rtV/aa9N/wwO4X8zb4fvoUCJ0Ii/+a85vr9u+o9hL77/jv8GDxyfnY7/fuwPf6/3oEIA91FQsKOgES+VftJxZ1/lX4Fg3FGGIlsi2SI6YdtxduCsIDqPub+/b7CgfsDNgNZx1dHQQSyghRCokUjhiSGecVmQTI9cr2Q/jL8TboTeMl55/xtPo8AH0KbQxo+Vr2eAIYAg/95fhd/JT6A/9Q/Ib5Ivkz8JrjUeWe60zrH+0l7jHxwPUV/3/8hQDvBl8I1xCBFWUOwAGg9bXubujR7HLpeuG+4M7sWOuM+bz+LvpR9KD5QPle/bj+wvRt9Ef03Ph188HzVuzO8UTuU/Kr+Qn+4vVl/HPn6AlqIOf9ig0iEH8R/R/0I+gTlQKL7oHjMuW94Iza3N9Q3zvr4+708RP5Evr29kj34P0aCnAENAAw/5v/zQA5/yb1ou+/8L3zaO5s4a/lX+PX5tfotvRD/D7/W/rV9BH5Uf2/+9L6BwEqGdH//AnkGB4XWQnzA8f6w/n8/fX0hPWJ/tr4x/15/E372vYI9A35iQSwDNMK/P9p9urzD/PN7x/1VQANAckN7QaLCewJ+xGA/QH7O/sL9MfwUvm7/swIEBLyHIwhDQ2fBLf2f/XcKKvvL+l78Ur3pfqh7Lrdcdfm4T7o1u119Bf5KvwV+QH4JAD/8V7mfOWf59zvsPXX9mwAcgaUBub+sfPu4UDjFOzY+gD95fdp6zHkkugR6OzyeP/kCY4GUgTG+1fz6u+K6SLrt++38WL71/7PBngEVASpA0Tz7fg2Aoz9AfUi/b0NxgDQEdMRywCU87Lu9/Tx9GbvDO3p7ZLkBu0k9WbzQO466GXxzva7+tgCffwO80/vMfax+9PwOfMY+o0DqgmrDh8PlPsz4pTfauwoQNIwjOPt3/vteP4tED0V0AdQApvva+nh6lnxG/K/83n93wLpBJ4D+PsJ9vX1YfXS643qZPfM8lv2JPoc/DD62/0WBhkXvxqUEB4HNQC4+mH0jfN28wbzHPO+8h/5YAEsCRMCkvk29Y7xjPPm+9EGXAcNBVYLpgQ1AA30du2O6kvsLfXu/TgLJAjfCFAG4hLeHXcZPAlR+hTzO/VU8AHtzvV4+BwBBg5TEHILKgM3AX8DB/6E+033IPg2AI/+rgm5C5YLLgiz/ND4gPiXDDk0ovBl56/pI/I1/SEIFQxxDzwP2g7XDnwPtgqRBLcDGAUe/Zn1Du696Hv3zwShDS0RqglYCIEG9Ad8CyAFXfwX9lT4t/g6+Q3sVOcW83H4aABkCo8XqxiaC5sEn/fd+076m/V+6Vru1PbO/YkEewsdDooE3f/BB3MHdAiTB5MFQvR66RTqFuw79dv5OgTuEfEEEQRr/DjwgAVgBycFFggC/iP54u/w9HD7qvza/n/2M/lD+h73MvUs+tn4OPU2+WD9p/fw8DfvC/TqAHFBSQ/v5ebm5e8m/50EVQLqAXQC1f+h/A/1XvJn8mP6kAP6C2kC+vzV8qHsDuaG4l3mW+5q+ID96wSXDlsRKwQ/+4EIPBP8EXoBtO8+53nlzuEE7GL4fwNxCQwTtBiUEDYJJQfvCAUNuBREDd0L4Qdd/Yz3DPU49pz5oPub/nsEfQVXCagSSSB3JSIalwSfALH4Hfbv+3YDsAZDBnAD4wclDLwOSghHCqkEmv4D/Gj/v/70+AH9EPPu86QA+xT1Hs8dhxflAgn0cvHS84MgbSzy59zq3vSu+3wINg22D8AMTQsMBlT38vBw7r7wnvYF/s7+KAHD/kkAUQZiB0/+DPH/8MfoKeq480H7Jfxb+kMBhgO7A+D+LfBh7Nv4S/YK/Rn/g/jq9aTyH/co8mPti+8n66v1eAfGDdQKlg2cB/AC0AFH+yn5J/xsBNcBpQi7DoUPMxEWDusLtfjV7MUAwwG3+fL6BfxL/Wr8rPsp/Or+uPoh+Zr8Bf1TABb/YPzP8arvY+6L7OgA4hSYF4ATbhK5DJAAF/b/9PAIkEwGBPnnruuR7Mj0oQV6DMgMwQf2+8/6XvYQ86PqWuKd6yLuvu3W8zL/mgYCBAcHjgaoAS37M/qI+L8DTAPm+h31EvG4+lr4ZPiK9e/7tQRsA6UC5PxB+EHzz/Hm7VHqmup57+H2NwndD+gEMgMmBBgDwfy9+Nz3E/LQ797v1/QV+/MBPgoxEFELuw+qB5QHpg2nBc8FNP6A9MHxI+5J7X3wIvgK+OD24/rx+WsB0gfMBLD9yPXf657yLgKIEPYaAyc8JxUWwgWzAdH5bC74Gt3tiPCN9Yv4tv+K/sH7yvwD9LvvjvO/9Mz5nv3wAskK+QUq/Ur7kPKH+nr6n/KA82X6WQfjEJAI4PrJ9JDui/DW9tX4yvOJ7/zrUvWo9Ff+wQicEjYQAw1fEPwLuwVQ+xb2lPuy/I/0Mfm5/mUGWwvHAeb3l/jC+p/5fP/iBYgA//uM/B3/7fN565zvP+51+NX90gYIA5YHd/sB+QT9nvug/pX9o/os+ksAywWcBWAC1/0O8yfv5vUQAooGCPnd8ADttemQ6YryExvXQTQMyAmGFCENVRHQFRcYmhZLFOEIhPqq6jXg+OMR7Sv5IAcPEpQUKhJxDJUHhQHP8hLyOO9p9BT9DQELAfv9fvK66xzwwPOh+bsAOAmVDPADLf2c8YntGu5H+gcHLQKjBZ8FAwOdBzYHnQokC2kErvyF7Bjucuy57cjpDvcL+akJb/+BBWYILQcYA2cB6f4h803xeeo+5uXkpetw9n4AagbJCKsFnQSZBuMGz/087JnpKu929E4CQAo6C3IGLwJgAmv/C/kB9cb4IAPlNnwUGOsa5BHkH+7v+4gJ3RRtGUcPqwW5Bo0Lewju9wP22fbE97P4XPU9+mT66/t4+T//5P7L/TL///qh+kP5/AA2/lf7TvaJ9zD4zAEgDgYT5g55DkMJMwCr+tD5pPI77KHvBPuzCwkHCvwI9lP7vP7HBIIGuAZGCFgO8gduA6T5au896rvqlfgDBPsL0hlOFJYMxwN7+xD0UfuJ8U3vovvrBuAL8ArqBZEKvgk1AEH5rvuT/0DzoQBdFjMd3gja+/b3ifI08R327P/+RM5e6w/t/kX4nfm+9k4Agw3bGb4NqfnV8g32Yvc7+bD99f2v+/z2qv9jBOb5UvMS6PrrTP+A/icB3wSiByIBov6B/S4A2Pkp8cv1J/ohAhP9mfIp93T1HfYL+1j3BvxZ+9T7UfqTAMMPePzH+OP4Ifo0+yv8jwEXA1wGDgFo/4QCP/ru7wj46PwH/q3z2e6Q7kvvj/Ew8bPuPvmt9yj7Z/6MAdb+g/ed9IXx1PZ39OrvE+4p9A7yBvpbAh0FSghsD+YVKBAvANv5nAGFEOIyvgTM73TvmfsT/Df9zQEvAbcB0wH5+NH3xvRn+x7+Cf0z/Hr25/Z69gn5ifZF+/v5svtj/iX8z/eI+Lv1ePFA97r10Pkt+DP5uPsn/ugEqQV6BLUC2AGD+jr4cfwc+54A5gAi/hsIDv8u+QQBrgJBBEf+CfnQ99P3hPnn+Dn6ZvvS+Ov8dgUsCbYB0/3T++/1RPnb+Vb21vV49eD2yQE1B7T9OvoW98b24fs3/ZcA7fhM7+Lu+e7n/HD/Df6I+zkA2v/h/pz9xPew9SUr+iXW/PD7/fdi+28Fow7gEMgFcfsT9VLy7/jH/IsB4QQFBxgANflt9JH03fBY7VfwPfDi97D6kwBCC9IPBhJ5EJcLvAkZBlMCiPgA+dn1VvEt8bf7CwRJDGkHhv2VAQ4FVgZZC8wSrApX93bzwPF891L8j/dB+pQBdgnfCKgIJwiq/Zv4BwHG/uT/BfgD8Jnyc/YF/V7/iwC0/Ib6LgG7BQ0HhQqBB6AGbwdXCnD7Re6z7Gz0dvYxAloLaBLWCgILeQsBCqj+rfP+7/r6EAdx7DrzB/ay+tIKLBGnFhIS6QkpAnv5wfpc9ln1ufySAqQA+/7OBKEJwQQr/KgAKgLwAyP9gfUPApUFPAZGAEz3afPI9l/4Av6j/Q4Ae/ru+d72ufiG+Ln63P7r+gYDLwpQCQwKdgv5ARwElgLLAlD8cPfy8C/5xPrN+5QCbABa/qsCzgI1Abz+8fgB8y/zxflj/K385vL+85/1sfAH9v3z+vd8+w0GwQmXB5EE+v5O+m32bvTW9hX5aPvt/Lf/qAeJAr38MvPV7oL2Wiy6EZ3xJ/Xx/+IOdQ4bCukBHv5H+U73uPRV+NHxo/Ks8yr5Ovwx+Jz36va++T77Dfa7+Ij8egTSBowRIRVfCTQEkP/x93D1Vv4ZBKkF4wI0+mz7bgCPAC759fHW8h/3kfny+E31FPmW+eD9mQXwC9MB2fa688z1fvud/pUEfwJAAosA9QCqAXL/Yf63+YoCbgkTCFgFbv2P+RL/SPqY8C7vXu2W8Xf6WQWyDLIFgwJ//139Kflg+QX6ygGVBJ8GJgxqCcv/c/VA8zHxOhGhFt3vgvH78Fz4UgexCxcGoAcJBqIDlASGAC35Efk1/6sCwQfDBNcA6ft198X6KfxXApIC6QSP/2QEzgK1/vT5WPXL9PHyUPfo+IL5qv6OAJYAqQOb/332d/TC9Oz05/UM94H7eP85CrL1je+384Pyf/VZ7psAXwRDA3wDtvun+NDz9/k7BiMVfBfiDrkDY/2i9RzzvvF88Ov0n/dJ+A39zQG7/jX8v/rRAeQF1wGuAJkAmwZmA5v1yPZQ/ZkBzAMwA3X43/ju/H74jwQKN0kM3Pfa+0v8wAByAQcBEf4Z90r2mvJc9nj7bgDaBDkHxQJg/u33wfxa+IH4YP+O/2MH9gYt9kPzd/mR9rDzaPuTBmAPERMQCIMAtgEYBj4EpgYABz8BGvzj+AXzM++E8bX3EvfK/xz/Ev9fCDMKGwKEBigEZgD8/KL6rPpo+yf5gfdg/rIA0P0y+eX8iPy69yb4lPlD+tH9WwwgDV0PqAvjB0ALuw4BDkgQvA7qBtr/EgU4/DD50vf298wDAAiIDa8OuASL+1/4pP46MpwiSfxMAC0GvgcTCVMH9gMvARABfwmvCIgAMfzq97r72P7h9j733PBf76H2M/hU94f3IwEl+B/92AEQBWkDGP2k8qL67fSo9vDzmft1/xn86AHCAW8Do/4q/tj8sfuh9QfyDOxC8E38zvY//HsDZP2B+vH2x/Qm+xz7jf7//FP8kvqk+vf5iAEZA277UfYY8Abzn/pV++ME4jbUFOr8PPZR9en1jPXYAVQFRAVm/TD2Ju5b8dX00fnB/5QOBw40C/gIW/xA7lHswfOZHlJMpAnh9Rj9LQJHDocSjgrE+l/zhO5o7fv50/85Ad4KTg+9CE39k/R09Tj+6gF2ABH5CgdhBJr0WvMa9Frx/exa8ev7ZgBBAD8Bmf0e/zUApfvQ9af3B/NH79H0T/dZ9q/zFfRg87D7vvmY/lkD7v0F/m7+Ovvs+Jf4cfRV96b5sgJeBd4DwwAX+ET19PhF/ocDXwIw+XT0EfpW+MX2nffv+N/6+v4a//b4hPt++f72F/eC+af5mQDkAzIBQAGGANcAdv/u+EP78frBAIEtExOJ9Vz75AKp/L39/AOKBr4KjwusBsb+0fzL+dz0+P5+DHALxAF7/H7/hv0s+xX4Svdo+c/7CQL0BtIAgP5y+Vv7TgCI/RH8a/Zi9C/95Pke/hUBXAS4AqwAYQT1BjwG6v6e8Qb1efcu9GL3BvyV/gX+wwCG+AD27/Zh8s31ufUFAQ0HqgaTCLUHXv03+iH+mf7R/az88v/3BVME9v5SBMkCLAXcBboC2wcWDD0KfwbCB4ULyf+w/Rz8APlZ91j9TwnrA7EBYAsvDXQo9DKv/pr1v/kg+wAGLA4kCxwJGgkuCrb8Qveb8g/9iANaCJMEcP+l+o0BIQHG/DX5lfar/2YFuwcuBGcAUAE0Af0A0QM3BKj+BvXm8zr+LP/fAjMA4/3o/B/9v/+a/y3/KPlM8R7z5PhB/XgFcAfQB6sJ6wdVANYB6/2Q91r4z/jQ+3AH0RRdFQEV4hMpCKEENABl+ojxSfGD+PT5mP4o/6QBQf/I+xn9+f27AtMH2ggQBXUDsffm9oj9NQHtBWANIA9PEBEEI/nh9LAE+DGCBVrwL/Dh9ucB3AAeDnURZw++AZ77jfsWAGD8EQQuBy8ByvhU9IX4Xf2D/dr1KPPn9vH8WwbzDMgLXgXU+dnznvgc/DwByP6u/Mv5Qvro+nf89vx1/J3+3/7RA+8E5QQxAED9Sf/v/c/+v/3iAKwCOwQ1AUb+BP60+dX0DfUe+Zz5SQPwCC4MSQWZAf4GSwDe/Tf7VPUT9pT9Vvmr+58BHgXzCEEKHg30C8IHfQXoAtD+OvuY+Qv5avstAJIBMQW8B70Bxv4G/r8D4SrIHmv5rPmA/DwB5ggjFD8YghiwDHICrP5yBJoA3f5+/Bn+M/sy/X4DLxjGJQ0igxobCAcEcwu7CKoJpQah/+b85/hC+cH90P8C/i39Pv44+rcAdP6j++7+eAN/CYwJDAEI/Pn4SPWt9S73BQFZ/3gBGv9d/JPzNPGk8ATznfI59mnxr/vm/TsAYf129oH86Pue+rj3N/Dz9UX19/z4BqoEVQMHARwCuvqT84P1bfdA+479D/8i/bD4Hfqu+MwAjAF9/7j7gPg2AH0GKDVlZsUVLgKw98Xzr/UW+Dn29fhe+bL5/Pfj9z37NP4iAx0Euv7m9jvxAvJH9Vv7+PnF/UD9oftJ+M34dPkM+Uz5YPzsA7YGXQV1/wH3NfXd9Az2tfWg8Uju3vap/CoA/gSoBksAePho9Dj2NP9u/uUACAMYAzL8+PYu8azxOfDG85/4KP7KBVcHOwgQAbX4KvgF+5j3GvnJ/GX/u//q+UL6Gf6k+Vr35fcy9jz9VfkG9y78lgCn/CD7UvuT/HH8IPkm/Tv6ofj296/4Fwc0QV4fS/yL/Hr9v/3R+1MDCgfQBSECVP9TAHYDFgG2ALf/+/oe/gT9+PTa/DABygGD/rT6f/1A+5D6cPnF9hL2ZvP29Pn9ufzx+HD38vd3+Pr98gMUBwkFWP5d+735OPit+qD3xvCA9lX84gBVBckIzgSb/nT8YvrK+KD+V/zS+lT4ifPw9cb7Vvzc/UwEKwkwDDMFev3G+JDyrPLd8nf1Jvn/+Yb6tQBbB1cJZAmpBRUAufzv/M38Gv/M/fYBx/8Z/qb9O/jf9o/8uQiaTC1cHg+hAP74x/miALwEXAV1B2kOxQoLAdsAE/8h/SoHTQaCBUICgwN5BKgAlQH2+cX10fqI9QH6TPtZ/LX7y/zg/EwABQdhAs39XfrS+kb4uPuSAWoDrv1T/uEAMwAH/oj+tPfk/LcGKPP+950FvgYNCZkI+AKhASUEywHU+Mf6g/ut9Sn6bwN5BxUFlgUlC80KWgiFCOv9RARk/vbzQfyJBpgC/v7N/esAKwhIBVMCyQDOCDQQBx6vJb8eiAwhAf34A/LBo1at1cF9/WM5";
let _aiW = null, _aiHann = null, _aiBitRev = null, _aiCos = null, _aiSin = null;
function _aiInit() {
  if (_aiW) return;
  const bin = atob(AI_FP_B64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const dv = new DataView(bytes.buffer);
  _aiW = new Float32Array(AI_FP_DIM);
  for (let i = 0; i < AI_FP_DIM; i++) _aiW[i] = dv.getInt16(i * 2, true) * AI_FP_SCALE;
  _aiHann = new Float32Array(AI_FP_N);
  for (let i = 0; i < AI_FP_N; i++) _aiHann[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / AI_FP_N);
  _aiBitRev = new Uint16Array(AI_FP_N);
  for (let i = 1, j = 0; i < AI_FP_N; i++) {
    let bit = AI_FP_N >> 1;
    while (j & bit) { j ^= bit; bit >>= 1; }
    j ^= bit;
    _aiBitRev[i] = j;
  }
  _aiCos = new Float32Array(AI_FP_N >> 1);
  _aiSin = new Float32Array(AI_FP_N >> 1);
  for (let i = 0; i < (AI_FP_N >> 1); i++) {
    const a = (-2 * Math.PI * i) / AI_FP_N;
    _aiCos[i] = Math.cos(a);
    _aiSin[i] = Math.sin(a);
  }
}
function _aiFft(re, im) {
  const N = AI_FP_N;
  for (let i = 1; i < N; i++) {
    const j = _aiBitRev[i];
    if (i < j) {
      let t = re[i]; re[i] = re[j]; re[j] = t;
      t = im[i]; im[i] = im[j]; im[j] = t;
    }
  }
  for (let len = 2; len <= N; len <<= 1) {
    const half = len >> 1, step = N / len;
    for (let i = 0; i < N; i += len) {
      for (let k = 0, tw = 0; k < half; k++, tw += step) {
        const wr = _aiCos[tw], wi = _aiSin[tw];
        const i1 = i + k, i2 = i1 + half;
        const vr = re[i2] * wr - im[i2] * wi;
        const vi = re[i2] * wi + im[i2] * wr;
        re[i2] = re[i1] - vr; im[i2] = im[i1] - vi;
        re[i1] += vr; im[i1] += vi;
      }
    }
  }
}
function aiFakeprintScore(pcm16k) {
  if (!pcm16k || pcm16k.length < AI_FP_N) return null;
  _aiInit();
  // Normalisation RMS (niveau fichier standard ~0.18) pour indépendance au volume utilisateur
  let sq = 0;
  for (let i = 0; i < pcm16k.length; i++) sq += pcm16k[i] * pcm16k[i];
  const rms = Math.sqrt(sq / pcm16k.length);
  if (!isFinite(rms) || rms < 0.002) return null;
  const gain = clamp(0.18 / rms, 0.5, 45);
  const hop = 2048;
  const nFrames = Math.floor((pcm16k.length - AI_FP_N) / hop) + 1;
  if (nFrames < 8) return null;
  const meanDb = new Float64Array(AI_FP_DIM);
  const re = new Float32Array(AI_FP_N), im = new Float32Array(AI_FP_N);
  const LOG10E_10 = 10 / Math.LN10;
  let validFrames = 0;
  for (let f = 0; f < nFrames; f++) {
    const off = f * hop;
    let fSq = 0;
    for (let i = 0; i < AI_FP_N; i++) {
      const s = pcm16k[off + i] * gain;
      fSq += s * s;
      re[i] = s * _aiHann[i];
      im[i] = 0;
    }
    if (fSq / AI_FP_N < 0.00025) continue; // ignore trames silencieuses
    _aiFft(re, im);
    for (let k = 0; k < AI_FP_DIM; k++) {
      const idx = AI_FP_B0 + k;
      let p = re[idx] * re[idx] + im[idx] * im[idx];
      if (p < 1e-10) p = 1e-10;
      else if (p > 1e6) p = 1e6;
      meanDb[k] += Math.log(p) * LOG10E_10;
    }
    validFrames++;
  }
  if (validFrames < 8) return null;
  const invF = 1 / validFrames;
  let activeBins = 0;
  for (let k = 0; k < AI_FP_DIM; k++) {
    meanDb[k] *= invF;
    if (meanDb[k] > -42) activeBins++;
  }
  // Sécurité : exige au moins 55 % de la bande 1-8 kHz active (évite faux positifs sur piano solo / lo-fi très filtré)
  if (activeBins < AI_FP_DIM * 0.55) return null;
  // Enveloppe inférieure (minimum_filter1d size=10, mode='nearest' : [i-5 .. i+4])
  const raw = new Float32Array(AI_FP_DIM);
  for (let i = 0; i < AI_FP_DIM; i++) {
    const lo = i > 5 ? i - 5 : 0, hi = i + 4 < AI_FP_DIM ? i + 4 : AI_FP_DIM - 1;
    let mn = meanDb[lo];
    for (let j = lo + 1; j <= hi; j++) if (meanDb[j] < mn) mn = meanDb[j];
    if (mn < -45) mn = -45;
    const r = meanDb[i] - mn;
    raw[i] = r > 0 ? r : 0;
  }
  // Calibration fenêtre courte : soustrait l'excès de plancher STFT par rapport aux morceaux complets (~0,30 dB)
  const sorted = Float32Array.from(raw).sort();
  const excess = Math.max(0, sorted[Math.floor(AI_FP_DIM * 0.35)] - 0.30);
  const res = new Float32Array(AI_FP_DIM);
  let mx = 0, sumR = 0;
  for (let i = 0; i < AI_FP_DIM; i++) {
    let r = raw[i] - excess;
    if (r < 0) r = 0;
    else if (r > 5) r = 5;
    res[i] = r;
    sumR += r;
    if (r > mx) mx = r;
  }
  if (mx < 0.8 || sumR / AI_FP_DIM < 0.015) return null;
  const invM = 1 / (mx + 1e-6);
  let logit = AI_FP_BIAS;
  for (let i = 0; i < AI_FP_DIM; i++) logit += _aiW[i] * (res[i] * invM);
  const prob = 1 / (1 + Math.exp(-clamp(logit, -40, 40)));
  return { prob, logit, frames: validFrames, maxRes: mx };
}
