import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import html2canvas from 'html2canvas'
import { formatHours } from './cinemaAnalytics'
import { storyImageDataURL } from './cinemaStoryExport'
import '../styles/CinemaJournal.css'
import { babakoulProfileCapture } from './babakoulProfileCapture'
import { cinemaMemories } from './cinemaMemories'
import { cinemaMemoriesExtra } from './cinemaMemoriesExtra'
import { cinemaSoloMemories } from './cinemaSoloMemories'
import { cinemaPremiumMemories } from './cinemaPremiumMemories'
import posterVariants from '../../data/cinema-poster-variants.json'
import { usePhotoTreatment, useShadowArt, RangeControl } from './CinemaStoryControls'
import { storyDetails, reviewExcerpt } from './cinemaDiaryDetails'

// Embed the approved profile photo so the journal's PNG export cannot lose it to CORS.
const avatar='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCACgAKADASIAAhEBAxEB/8QAHQAAAgMBAQEBAQAAAAAAAAAABgcEBQgDCQECAP/EAD4QAAEDAgQEBAMGBQMDBQAAAAECAwQFEQAGEiETMUFRByJhcQgUgRUyQpGhsSNS0eHwJDPBYnKCQ1NjovH/xAAaAQACAwEBAAAAAAAAAAAAAAAEBQIDBgEA/8QALxEAAgICAQMDAwIGAwEAAAAAAQIAAwQRIQUSMRMiQRRRYXGBIzKRscHwBqHR8f/aAAwDAQACEQMRAD8A2lVUOJR5VWuLg2xV0+uqbWY0jTccrjFy4dKCw95mzyPbAPmUGnu61L0gboXywkP3jFV2NSzrOY6EoKRIfCFddN9vywuc2Z+gUqO4mJUHleUhJShX9MDdX+IDItMqX2FLrcF2QSW1vNqCmWl7WQtYBSlRv398BXidnenNUqXMdqcdPAQXG2k6Tqsm4IJ5jkL++K/VWFJjPxsShzJ8XFPok1dCcpkyq1BjyrEWxIHdX/V3wo/FD4gWPEaiHL9MiyI0uY6mO1HeWACtR8xUR0AHLCCrWapIhzmogU07Plqkvy0n+I6kgaUX6Ab398DH23LbWlRJJBuFjfSfTqcWIGYeYwNVVZ4HP3jYyrkhmrUqXU51fdZeiurZ0MqI0aTa4AHLr7YGq67UkVIMyJBqEmM4GQkrspdjcDUN+YGBVyv1hhLqGKg/HEn/AHUNEjUbWN/6Yk0+gTnXW5Xz3BULWaKwFE9+eJBQPM57i3En1CurVFdbeaVFmBV06FkXHb198XlM8acz0qnN0mPO4rBUFAKvfYbAkWNuX5YCa+1IVJUJrrZKdtd+f9xiDGQ20nZPEPNJuDfEig1uDliDqOeP4r1t7hSJL6UnQLKUQoJAJuQSLjc4+Ibdr0p6Wmucd6QVKWy4oC6VdAeWFxBWpcJJWlalNXCFAW5ne/7YnRpSYMpMxalIQ2b3Pcjp/gwM9W/EYU3IhGxxLrg0eFVU01anIzjYBWvihYvuN7bcrHbviJmVCodbQUs+dRSoqQboUT+IYF/9aZCpLr7jmtwqFup7k4II8K7IckvLDtro3vbHvS7TzIHI9QFQNS2psXUpuXMW6gOHZCQN/wA8OfKeYcuxihkMLW4U2UtxQQoe3T/BhMtOttMsIfJTwkhKbHcG5Nzba/8AXE5M9t1tRUFpCfurJ3+vfFDITCEsA+ZoSnZkXlqsOzKfHU+zKUlwJHkcQvuL7Eeo6H0w4WfiFzXBoJdj0FKHbai7UF6AOdrJTdTlttrC/fGKaXJqKUtGRIeU0PuEKUQ2OnPl7YcNMquaJFOZytNRJlpk6FsKCCpSkHkNVuWA3r7TtTD0sW4AWCa08KM3eIppMfMOZXYdQjPuKckMFgoktJJvdJBsLAkhJFrdTjSdIq7ciI27FTdt1IUkkbnbnhF5CdeEYNgspIRZxLv30+XSDp58gB9Bhm0CoR6emHl9lClLaZurSrUEJHl1H3P/AD2xdUxqPJivNVbuUXn8facJT6k367YT/jtWVOZLqNMp7ZcnSUcCO2LgrdXskA++/sDhm1OosLaUpp5Fgkm4N8ILxSzvTaVKmVuZ/Fap14ENltGtb0s31KSn8RCbpAGwAWTz2NuJA1FmEndYDrxMh03L7tLpSpbAS7LZUpiZEeHlkJFtQJ/CQSbHChz3mJTlScgoXKjRm7pEWQ4QUg9un1HPDWzjmqVCkzKouiPw4zzhdtrSdCjtdSe/164RueK0zWKguckkuFFieqiDsD+mB6V7mG5orrCAdDiVj4C4jakt8SODe9yST7c/zxzgcZ5xDaoqlB640Jbvwrk2IAHMc/ri4djU+jsKFRLipXDHFbbtpRfoSSLn09cQUVGVBjqmQGUho389unT2/tg9W40IvevbbJnWNR2YL7LtbkWCHLJQhfmItfzDttitnVlU6Q+GmDwSTYnZVgdv+MWLEyo5hpqmeKhCivSopTc8h1O/XEydlqJSqQh9tCeMpYSVuKutYPPboP2x3YB93mVmtiPZ4g4JDhbSZoJQ8q6HVG+q/viSQlnSFjZQATb3xOzFSwIkGZHBMZLSUL0jcE7jb1AOIvAToZW2tSUoWDpUNVv8viwe4AwK4emxBnfj1FtSGm3NBUQBfpiVGL+iSuY427IbbGnSdRO/T9Mc1soVHTIQ4oqbCgpB97XB746LgimvamgVJUArVfUVX6e+xxxl3IrZo7hJRaeqpUJx55KGp7TiQhI31tk2IPry3xymuNtPLhLloOi41rNyodTYfX6Yo2VVJt9MtMlxly2lFt7p7/8A5jsGpjs1yVLV+FR3IAva4PtijsIJhJyFIAA5lq2tDqnEym/Ig3CUruVHpuP3x3hyGeNqdZdIubaze/UfttirLjqktOtLSpOgJJItc87+2L3LYTLloivBCQLK1Xv7/wBcRYDWzO1sWYAS9pz0ktNupQoJeISSogC/Lf64YlAzZnTL7jD9MW8tbRCGtRDgA/lCfYYBnVxZjylROElqO0GUNAnXYfiPcncn3wV5aDvHa0Enh6XGz173B+mAn48xlX7j2gx75W+ICvy248atQo6lIUn+KpJSpPU2I3Th7eG+enapUJK9T7rzrccMAG5uAeZ62JJHe+Mt5Jp5mVcxNAebccBCVpBskqNrfkfzxrPwspNGy284XW21uPrY4K1JKQhCgQqx6Wsfa5wBZ3O+gYz7aqqSdbJn9mVUiDHcGvQL6dR6DvjKXjPWZVHqU+sMzzohxnH2Q7Yo4jh/i6bbhR0Ae/a+G947eNlKyYyuJw335jutDWkHSVJTdVzyHrbkMYT8RJmYcxzkzqy++++4UnWVWTvvZKeSU7jYYYu/c0TYOKyL3niD9dz27X2iqQw7pUtLgUQmywnkCCRtffAU5VIpnokSWLaXUL0m1lAKHS5/PE6vRGmQY6lFSgjcA7KPYegOKqBDpdQP+rXwX7/w3r2Cu4Pb9sGUqoGyJZcz9wVTLPNMOaa1KjIbslZ4rf8A8gVdQV6/2x+6Gl9NPlRZcYqQtspUbdbbnE+lzEMtuQaypuVEZGltL6fMk9gedsVdezczUY70ODHSzFZISoNp06x2v2x7bsOxR4+Z0rUjeq7a3viWnh/GhOQ5CgbhMgi3UjSL4r67JfqEzhltSklSgkIBSUjpt022+mJGUKkhyEWKfHVr4ll6TbULdD19ueDqgUCTUkimyWw8kKCmlvJJW0b7WVzt6csQaz0nJacCC2pQhg1Cy1V6rFjwt2wVhWkJJGncJvg1ongxMeWl+Qlxzby3QdP6YcmQfDuOyy0t9JccsAtRTYnDmomXYkJtASyByPLANnUSnCy8dMS09zzK73gLJSwrgQ1m/m1WsQT/AJywOZj8IKo2WnYrL7im02WlKCEj++N1pgMqBTwhuOicfy8nQZzRCord9NrgWOKV6syn3TrdGqce2ectTpdRpjscPRuGY5sNe2m/MnFS88DPBKypGk2Cjta/LGwfFzwW4jDk1lBUsfdJte3v1xk2rUadl/MbcKoxFJSl7SAva9zYYbVZCZC9ymI8jEfGftbxOD0OXTpFjdxtrZKT2IBsfzxf0dyC0puUnUpt1CwtBHmbFrEevP8AXH8tTUpl5tzcOKKr89++OFPivxmXNYBu4NAvzvfl/nTEjojU8oNbbEK6ZCgt8H5d4qK12QT3/wAtgyqFOj037MZi1FSJaWiX9BtZxXmDZ9gRgKy6v5N9ovtElLt0g7gn/jpg1y/x6jUXnvI2suKKyoX5kkYAtHu2T4jfGIddAcmNrwmarK3WZVLYYLjatPGdRdLKr9Te3+cjh9Uio1ZipswcxrQR82njFn/bcuPKR0AsOXPc98Ivw5TmajPfasGF/puKlZSogha081W5bbHthuZYlLrE9DtXkOJJcDpDRupRCgQewG3XCm9vPZ53H9NY4Ng41E/8Q9NTCqsbNL0Bc2jw2plLmBButhTznFQ9p6pOopJ6G2MmSfK2ma4p5w6bqUtwkBYUUgEcr8saj+JHNVeynPqEGZSpKXZzziIMVh5sRixc2dIBK1XBuQoJFzbGQZLVQiRqiEuq4biuIW73CF8jhwNE8xPQp7AZVVdaJJLmtB4xAJUbW53FvYYp59MmKT/pwQwkG+lPMgYkxGnZmouaRpVp02PUWuLY7yKy7GhrpyRdyyglQGwvp335dfzwfUCvAgeQndyYMz58gx0xnipKm0WvfdSex/zpj9UpCy4ERwLqVoKbXuDiJJbdfcCiLEm6irrgy8KstSszZibjMtXS0QpRI2HvguwiustFHustA/pGh4R+HpnqEuQ2VNI3ura52/bD6oGRokd0Prauq2yQNgcVEOrUHw+hNUlmKuXMUgKSy2i53/Eo9L7nH4g+PcKkyVNV+lBCArbhC5SO22M7ZXdkksgj2u/HxQEsPMdNBpXAbBLVgbWwVxI558r22wA5N8Z/DnMKW47NTTEfNgGpCSkn2J2wzYjkV5KXI7yFpVsCk7YXW0W1n3jUbUZNVw2jbnVppIUBcXAxbwI5O9+QxDYYRxSokXxOTV6TTBxqjNZjoSbqW4sJSB3JOBjS1nCjcI9RE5YzpVcrM1iA5GfaQoOJOkkbg4yh8TngZLjUJeYo7J1tLCioDqORxqyT4yeF8VpCU5piPE7XZVxAD22x2kTMn+L2WKnl6I8l8uMK8ixZR9QDiVL5OAwd1IX5gt/02aprVhv45nlGUhxDD8dakKV5lHtY78+wwwKnTaSzlmBPZe1LbmBt0J2FlC/0sf3wP+KOT6p4cZ9mUNbNkhwlsL5KFz+tsQYGY2H4jlPcjFaHFa+GtZSAobHcWuMalv4gDqZmV1WWrcc+JfwTOSUyOI4pLJHmO9xfl6YP8qRXYAckLdslJSuw2139bHfC8oSUIf8AuKDFkJCFrvY6Rtfqdzv6YdlEXT3MsuS0U9wy469Tl3eIXB5bbDdO29xvtgDJs0I16dT3He/EL6PnGrIeKRAbTDjQy0hgOaFKKxYqA6jcknsOmDLLGZDIgGQ/xGXFFQQGz5lne1iOYP67YWK31yqq1VFR24sKMlPEHENgCAFBR5k79sGPh9TV5kebTFnoUYiSpTCmy2XEg3unoTcXsLczhdYFVC3iPaS1loVjv9f7wR8W4FNrKKRVKbU2qjXoCFyqjKkhSWpTr6QeCVEWKk/hSNkpA3ucZqzXJnvVFynQ1MNLbVd8XCiVWueXQcsad8dquvLCDljLtWakxa0gKtFWla1AApSlJ30g3Fz/ANJtzxm6v0+sUuuyGHqc4zPDIU6ysXWNhz7GxSbeow0UHui9AFr2D5gFUkKgB0EfxkpKjvyHX2uMVcuKpcxtsyCsKSHNzvc7j+mJ1edfkPPy9XDUhAS4kbqttcj26jFY4hciMlhl0qeC0MhYVutBOq/03+hwwqB7dxXkE71KqfKCJLkQk2a2Cu5HX8740V8KmX0TIMyqqQNTzzcdJt0CbqP6jGZ6q6h2pSCg+VSjY9x3xuX4a6C3QsgUxSmwFyUGSs2t97l+gGI9Uf08YAeTAumqbspvsu486bT8uUZpLr7MVDq0jUtaE3UfU4qqrlvwmzctUeoUulOvE7LCUtrB9FC2Et4wZVz1WKi5JyrXagmPKN3oinSWmj3R13525A372wvs1ZFzDlWVR3srz6/Ncdipcmq+RIcZkXOpAANrAadJub3wvxMM2AMLdH/fzDMvLNZKGnY/38TQUjwCyvGXxqO+5FUlWtF1BSVYPskx5lOCo0txR4ACAb7GwtcDC9g1WsZdh02CioS6zGlR2lSXTDWlcRxSRqbWbBK9JuNabHuDzwa0CfKSQxJXqUDpCu9sQy2trBrsbf5hGFXU2ra17T9oxg458qt1sErF7DCizn4eVvP0sfas4xIYsQniHYg8tPXDyy5R0yqI5OV5ilJ2PXCU8ScwZhp9TbiROKgPG6nktKcQyi9uSdyeuB8KxtkV+YVm1K6j1PH2n4y78PmTGCg1OqTXtFrNodDaBjReQ8nZDhRI7cSCGpMUXbkNuHWDbmd7H174wNTK34s1zxKNG+3pkSCJhZTLVT3FMcEE2dI5kWsbcze22NFZOi/Ec9X4zUahU2HTC5wV1Vi5acbH/qKjOKK0KI5cgeuJ9UovNW3tHP51F+DbR6hVam/XX/sWHx65SgUfNeX81JaBaloktq0j7y0JBA97K/TGVWGGiDMaIKFLDKTpvoAF1Kt+2N3/AB7ZTlT/AAkptVRq+Yo9XZdvbfS4lTauXqU4xdQEtIZQia82tu6StK2dQ1262HbbfHOk5DNiLs8jYhXUMcHJIHzzLugUuE3DbcTWGJSHlFLsVaLLFxstPcA4ZPhaw1BTOptUeZa46Twlum6XBoWkg9tiD0INsU0OFkp2iKTTFraqgWl1ADZDdhzAJ5c+Q7Y/U6iyYrTM1bq0tqtoXxPMVAW597/mMdtb1gUJ1CqKPpmFgG9fYw+qbJRQXcvs1BpUx+UHFaFDyNgEAKPI3Kibc7AYO/D/ACvmuAYjdPkRXEyFFCHwrUWwCOXQHsCeY7YVWT6ciStHzD62+I4WA4hsFKFpO+r+uHvkWpS6RO+xuIFlxxTOsEBSgE3uR9efTAWRb6C9uu4b5jXFxfqSXVu1tcfb94zc9fDl4cS24s/LmXYeX3YUv5pt2mx0tLVsbpUR3BsO3TGOfiK8Jn6hnqfOgVF2G+9EEha+KbvADSTe3PyIBB62N8eii5iQv5d9wFtW3v8A2xkX4y4K2aO9NpUx2m1BlDrbT3A1tvMuDStBI5cxYnqBjS3IFHcvHMwvTsmyyz07DvjiYIlUhVCeUldYjutgHXxbXWT3Qb7+oOB+o1SC7FdYZQGlkEEst6Aem/W3pixdytVzHc48tC3myoXW4SFjoq/t++Bh+A40+tcohBF0katvf1xKlVY8nZjTLsdE0q6BlI40oOpJSTaxPsMejnhlEYZy3S2G0kIENmw/8Bjz0lRHVBDMJhxx+XpDTSU3WdRslIHc3x6F+FC1ryhRVuaOL8iwlzStKwFhsBQ1JJB3BFwSMD9aJatSPzB+iIqXOvyQIwk5bjvtCxOoi974jyMty76SQUjrYYvqWsq0Ap2Jte2wxavtISLBN8ZtLnUzTNjL5EBV0F5IJdcsOwx8bZ4ElvTeyR+eLjMNQYp7Q1pKluK0toHMnFF828+QjgKS5a+2LWd3GzK1qVTxHf4YLE6C7AJBARfniPnLw2hSlcUlKSoHmL79sVXhaqbGlNoDllOAA9vbDLznOaiUpwSWlpW3p1G3LVsD+eFQusqyNKdbhdtKuo2NxLQ8iLpUjiRXFJN9ig7frhy5LaeZiIQ8dRSOe18A0edxlgBIKb7YPcvOpbjkbDtizLuttTtaRrxUX3CLP4umW3/BXMTrgCvlhGeT7h9u37486ml0hUwR0TpLAUlJu22FJUb+9+Yxvz4y6mI3gJmZrXpcmqiRGiT+NchH/CTjzzp8wQZDjbrPENtSFEEHUeZPQX/phn0FG+nY/k/2EX9UcJaqfgf5hxDlQLqpTbbrrmoIDgIKlcuY79fbBLPntlbUAoPBaSkhHMBaTvYj0wC0CqM06oony2XFPKF0k+VG4sbdza+DVuC9Lpqa80A9H1qSSLlIBvsbfl+XLDJq/duVJftdb/8AkMsqPx0QRLiNOOgupS6kt3Qf5T73PPp1w8fDPL7tTzBSaq7T0rcdOhEfi+bQn72onlsPe2M/+HEVQqzZS44wC4htSFuX+9Y6yPS1jf8AfGt/hwyRKcz2mVVraY8RcluKq4DR2Fle4WhVunXnihccW3gD94VdnvjYjMw+DqNbMFNudBCyEi40q02/LGMfG/wvzbVq/X5ivEEoe+aRJj0ae6Gg/GSAWnGVqOlYSQoFNrhQN+Yvu2sRBIR5eY5WwJVKi02ptGFV4UeUzc/w32UuJHqAoEA+2H1iBhMHi5bY52J45ZnYdjVN+O7w3pTbilqULJuST5kgbad9rYEKvF4M0okR1Lk+VAjoF7qNrAn6jb1x6veMXw7eH2f20pqFHQy4hstsPR0JQ40COSFAbD05Yw54lfBfnfKTUqdQq1SJdJjqW+ZEkuMy22xfZekKQqwGxFvpiNSBDzGT54vTQmXXZzyqkNR0rQogkG1ja1tuXbG4fhPrbNd8KKa22AF0t52nrTq1W0q1J/8AqsYx1Hyp9o1aFApTRkPLWW1JFwFKB3Orp7nGj/hvznDyrmNeRK3A+ynqpbgIsOG48i4FlDqQNO/YYj1JRdj6XyOZLpjPRk9zng8f11NhUsBICdtt8WEh5vSe4GKemuhN19x1OPkuoBRUOw3xk1TmbL1uJRZlfBksSUs8X5dfEKb7qHW3rbHYZzyWXUNtom8YgA3YsAeuxIJ+mIFTd4uoKUkX8oud7YrYFOpxlpMgtp7qUsDBSqD/ADDcGa0g+2OXL9Yp9MgiYxKQ64RqQGrEq7AeuCeTmiq5ny9Ips2hSYnzASkLkBJUUg31Ajly5YVmUWW4NWYcflstRgf4a1OJIA9MO6K227DTKDzTzdr60OBQPrtgTJKLr2wqtmbl4Bw6ZLirCXNhe4PpgtguuNNgk+mOE2oRXnS3GKCUm23fH9OcZZhOSn3247DCC666tVktpAupRJ5AAEnAt5DDUvR9ciZd+PnPbsegZbyPBkhL02WupyPRpoFDf5rWoj/sxj2nRJ9RbbbgKCjJClrWs2CO1yevXF141+I0/wAZfFer5phBz7JQ4IlNCrjREZ2Qr0KiCs+qsDzU6UiSgNNhJaQXE8M2BPf3xqsDFOPjrUPPk/qZkM3LW+9rW32+BCxdLqVMVFhuvcdb6FhpSWlabI28t9ySRhqeEsicmDJjKp70luUlbLkKM0QolSQlOx2F1KsfbbC6yxneM7TkUzMNJRKS24XWlpeAejrPMAEG4Pa1u2GLCz5RqNBj0+krlMSlSW3nloUA8oJVcI1DZI5Hv6Yi/rdwXXz5/ELVsVajZ3ca4Hzv4/7jHyRlqZIz7Co0+I4y7SdDspLbeovuEBQSkDdRJtc8hbfGyMnUQ5Kp0ipTWeFXaiCHlcXUpuOrT5dja/lFzjOHhXnaFUPE6i1mbOVJNcp0dmpFKdRbfQpQDewH4QkHvucavq/yM4vvJUnVETxHNwPKedhztsbX7YaY+MKwSszWf1N8ohTwPtJj80FoLuNueKCpyEm7qCN+ePkmocBS21q23GBSrV9uMFanQEj1xLW4uk2pzW3WrOqsE4VfijCpddynV6PV5bkeFNjLZfcadDakNkbnUdk2t7YCPGT4oMn+H0Z6BHf+060QQiCwrZHq4vkgenM9BjEviT40Z88S33F5hrDqYWrU3BjqKI6B0ukfe91Xx0JJK2vEIncweHXhHJqtIybMezGqQhGp50pIDovrFwANOw5dzvhW5vzTUK4tuvStMWSJAXG4B0lBG9welrDFK7ItcCxuOWI7jTkpSVOqKrCwv27YkU2eYbXcACfmbi+H3xxj+I+WhHqqw1XaalLctFrB4dHk+h6jofQjDRlP8dtxLbgBcQUpPY4xj4UwnqPl+LXqe+pmWh9a0rT/AN1rHuCBYjGpMqZkRWYrZdCWn9IKkX2v3HpjNZNS12kp43NVh3mykCzzqCkrIK6VVFVhuXLUl46nilwq0L/nsb4LaZlWvTkofiZgjcGw2cjpJV6E8/ywUttIdAQU7HY2HTEmLCiM/wCwnQo/yGwJ9sW1XluDGWOKqj7l2JHpuTMyVKUwwKzTIjSVJT/DZUsm4Ft1K23wfL8LKLFbNPGbq0upvJ0uCC8GEIJ52tfl1OBuJTpTq9LcmSnUb+RQ/phiZUp6adFJZbVxFffWslSlG/VR3OKcy0omwYc7VWgKialXQMqu5Vc+QXNkSmkmyHHlla1DuVHc+5xm342fiGYpVMc8HcqyiZEwAVx9lf8Att7ERQR+JWxX2TYfiwyPip+IFjwjoyKHQHEO5qqrKjG1C6IbfIvr7m+yUnmdzsN/NcGo1+fMfq8t11+Q4uQ6+8vUtThuVLJ6knrj3TsM5LjJu8Dx+fzEXUcv6dfpqvn/AHUJhXWKXRFyUtoQZNkpSDva41bn2xTxK26Z2iG3fUsghQ++k7iwxGXVS3SmY7UZgvoUbrWNVh3sf82xOyZSF1KorkPalcMaiom2+NCFCAkzMZF5s0F+IStSnoUUzF3CzsgqsPpcYY3hVl8zy5mCrtgtt7soBBSpd/xd+9sLGsK+0JsalxwSFLutQ/b98Odc9zLNHpOWqUyPnHmeKQk3Pm2H9unLc4GtOl2ZSH3xD2h5ofoVfiVClOcN6MoEEjygg7AjtjVmS83sqyi7VqnVVOvVJ8qUXEpSVudtAJUvTvZOw5bYx5ljLTreiRVZRLyhq4QIt9cN3L0tMUtsMqUVo+4EjdRtbSPW18Sx8k1nR8GD3UhxuOfOPiFSqe0t1cpIWkHy3sTjGvj18SlcmuPZcyPxErN0yJiVW0D+Vs8tW/Pp78l143+OWbPEesSfsCmyotDSopjsDyqdT0W4diSeekbD154Sq6zW2HLPtJQQd0lNiMHaJgo1ufupGvKdU84wp1TpK1r16yo9yedziAUznLh4hA6gczi2j1sSLNTWgm52PQY6TYIsp5hWpJ3Ax4yYOpSCIVbHniSmNoAFu+JbLRsDaxHM9sTEMhQGw7Y5qTBja8MWGpWQ2GkG625Lja7dLqv+xw18shTelAGhaDsQcKPwHfQZ86iun74D7aCNlHkfrhyRY64ssoCCLG4xnswFLGH7zV4Ld9SsP0jGokxailD1jfrfngsgQUunUlu4PXAFRnrgJuQcGVLmVBiyWXgUdiL4CXg+Y3VmA3D2gKiwlBTqE7dCMWNazbEo8QqbCFuqQS20n8Sun0GAhVRmKQEKXY9bDH35FbqOI9dSlbm/TFVyq55MJW1tcCZv8ZcgS8+V6TWqgt1yUsG69Nx6j2tjKs/Lr1GqEmlsPqU2y6UkkWUog9e2PQvPDTbFNeS1YHQQD74xbXKUU5gnarE8Y7+uGuBkd5KDwIh6vV6SBt8kxbO0VbSNYTcYLcqtt0ykSZq0i9tO/c8sWq6Sl5BCkC1tza2+K+qM/I0jhAWBcufU4aAmwdpmabjmdch041DMcdxwXSFjUSRYXPrt17j3GG/GDf2tOrTiUuPSXfl4gIN0NI/h3sdwonUD0IUk8xfC3ymUUmjmepXCW+6plT3/ALTYRqWr20gj3UMEFBraKgv7QmoWGnQEMRkqJWloCyUDqTw9Y/7kDHLQNbkFJJ1GUxUm4jIecc1KXulRIKlXta3vcH/yA74OMiwqnWJDVWkuqjx76kNo5rta1+m/+b3AXFFgqlTWZ1d0paOlSIx3MgqFxt/Kq7gPbWOww1qFWSChmGhTrjgRZttJOn8XPl+IHf8Am97AsCR3NLgde1ZiGVVXGFFajcEk2UOmPqvkqxE16UuAdfxIOO86k8dGpvz3FrXv/nMc++B6Mp2hVELt/p3jpdSRsD0P+fuNnKjcWznPpRaKuF5gOWJFEfVYxH1bH7t8XMyKF2db8wI6e19v6bnviokRiy8JCBskpPS3LEjrXE6DuWHyYSogoNrcvTpiQ2wlIsR0G+JlPjolMpUUgm3LEpURtuw6G22I7k9yVkyUulZihy21FN16dj0ONPQUszUNPlIKlAHUOeMwxGww+3JZSLsqCrexvjaGVMvwqhQoFRjtAIkMNuptvspIOEXVmCFX+803Qf4qtX9uZAgUyQSlbFufIjc4ZGX6Mp9hDpQb2398c6PQ0JIStGwsBbDIotFZbiJKUg9fbCF7yeBNUlKgQIfp/wAuskotc8zjohlx5ICBcDBDWICeKUpNxiGlkBstoSBscVM5MuRAIv8AMVI+d1JKdSE3J7KV/bGPc0U4RM01RlYsESF2v0vb+uN5SqckpOtFzbljGvirT22PECrtHyIUtCgEjqUjf9MNOjb9Vt/aIf8AkvFCkff/ABA1uKTe6bkAi18D+dY4bplwkJ0rHPlfBe00rmClQt9RbuMDedy39lONKN1EiwPX09caVBozFliZTTm5E1MCiMfw2koKn1nYICiBb1JG3tgny3IcalMwstsIXM1tqXLf+40Qon67kWAtgMRUApb6FLsQUgW6J0i1vQdMG2S5RVZqFDccSjzKUE2Fx5tjyvdH5KxJgFG2nhsnQjHyzFabCFkSqnPcQgpddOlKNTaCnSBsmyjbb0w1csxazJcQ08Y8NhSrBmOiwF1LIF+tipX0tgLyvGkx0IIZc0siygB/ISeXYmOn88M2isBkJYKkr4YKQQN1aAED9Ur/ADwvssB/lH7y4VkDkz//2Q=='
const STAT_TITLES={profile:'les brouillons de baba',cinemaIntro:'un petit récap',photoPosters:'j’ai passé mon année au cinéma',awards:'the baba awards',award:'un prix',pathe:'rentabilité Pathé',open:'mon année au cinéma',time:'sur grand écran',sessions:'18 séances',company:'le cinéma se partage',genres:'mes genres',actor:'les visages qui reviennent',month:'mon busiest month',love:'in the mood for love',action:'place à l’action',best:'mes coups de cœur',visuals:'les plus beaux visuellement',all:'mon année en films',end:'that’s a wrap'}
const months=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
const dateMonth=f=>Number(String(f.watched_date??'').match(/^\d{4}-(\d{2})-\d{2}$/)?.[1]??String(f.watched_date??'').match(/^\d{2}\/(\d{2})\/\d{4}$/)?.[1]??0)
function dateLabel(f){const d=String(f?.watched_date??'');const m=d.match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?Number(m[3])+' '+months[Number(m[2])-1]:''}
const titleOf=f=>f?.metadata?.title==='Practical Magic 2'?'Practical Magic 2':f?.title??''
const makeStat=kind=>({id:'stat-'+kind,kind})
function initialSequence(films){
  const film=needle=>films.find(f=>f.title.toLowerCase().includes(needle))
  const memory=needle=>{const f=film(needle);return f?{id:'memory-'+f.id,kind:'memory',filmId:f.id}:null}
  return [makeStat('profile'),makeStat('cinemaIntro'),makeStat('photoPosters'),makeStat('time'),makeStat('sessions'),makeStat('open'),makeStat('awards'),makeStat('award'),memory('the drama'),memory('spider-man'),makeStat('genres'),memory('other mommy'),makeStat('love'),memory('hunger games'),makeStat('best'),makeStat('visuals'),makeStat('month'),makeStat('company'),memory('avengers'),makeStat('actor'),makeStat('all'),makeStat('end'),makeStat('pathe')].filter(Boolean)
}
function useArt(urls){
  const [images,setImages]=useState({})
  const key=JSON.stringify([...new Set(urls.filter(Boolean))])
  useEffect(()=>{
    let active=true
    const list=JSON.parse(key)
    list.forEach(url=>{if(images[url])return;storyImageDataURL(url).then(data=>{if(active&&data)setImages(old=>({...old,[url]:data}))}).catch(()=>{})})
    return()=>{active=false}
  },[key])
  return images
}
function Poster({film,art,className=''}){
  const url=art[film?.metadata?.poster_url]
  return url?<img className={'cj-poster '+className} style={{borderRadius:7}} src={url} alt={titleOf(film)}/>:null
}
function Reel({films,art,limit=4}){
  const shown=films.filter(f=>art[f.metadata?.poster_url]).slice(0,limit)
  if(!shown.length)return null
  return <div className="cj-reel" style={{gridTemplateColumns:'repeat('+shown.length+', minmax(0,1fr))',borderRadius:10,overflow:'hidden'}}>{shown.map(f=><Poster key={f.id} film={f} art={art}/>)}</div>
}
function Brand(){return <div className="cj-brand"><span className="cj-brand-mark"><i/><i/><i/></span><b>Letterboxd</b></div>}
function StoryBrand({art}){return <>
  <span className="cj-brand-mark" aria-label="Letterboxd" style={{position:'absolute',top:34,left:38,zIndex:20,pointerEvents:'none'}}><i/><i/><i/></span>
  <div style={{position:'absolute',top:29,left:'50%',transform:'translateX(-50%)',zIndex:20,pointerEvents:'none',display:'flex',alignItems:'center',gap:6}}><img src={art[avatar]??avatar} alt="" style={{display:'block',width:23,height:23,objectFit:'cover',borderRadius:'50%'}}/><span style={{fontSize:15,lineHeight:1,fontWeight:500,color:'#f5f4f0'}}>@babakoul</span></div>
</>}
function Reveal({children,delay=0,className=''}) {
  const reduced=useReducedMotion()
  return <motion.div data-cj-reveal className={className} initial={reduced?false:{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.48,delay:reduced?0:delay,ease:[.22,.7,.25,1]}}>{children}</motion.div>
}
function JournalSlide({slide,film,films,all,stats,allStats,edition,photo,art,placement,layout,caption,config={},photoArt,shadowArt,exportId='cj-export'}){
  const kind=slide.kind,time=stats.analytics?.cinemaTime
  const best=films.filter(f=>f.letterboxd_rating===5)
  const visualPicks=['colony','dune','la gradiva','hunger games'].map(needle=>films.find(f=>titleOf(f).toLowerCase().includes(needle))).filter(Boolean)
  const actor=stats.analytics?.actors?.ranking?.[0]
  const counts=Array(12).fill(0)
  films.forEach(f=>{const m=dateMonth(f);if(m>=1&&m<=12)counts[m-1]++})
  const max=Math.max(0,...counts),peaks=counts.flatMap((n,i)=>n===max&&max>0?[i]:[])
  const accompanied=films.filter(f=>['Accompagnée','En date'].includes(f.company)).length
  const alone=films.filter(f=>f.company==='Seule').length
  const recent=[...films].sort((a,b)=>String(b.watched_date).localeCompare(String(a.watched_date)))
  const mood=films.filter(f=>f.metadata?.genres?.some(g=>Number(g.id)===(kind==='love'?10749:28)))
  const artPhoto=photoArt??art[photo]
  const details=storyDetails(film)
  const review=config.showReview?(config.reviewText??reviewExcerpt(details.review)):''
  const cardStyle={width:Math.round((review?(layout==='duo'?175:220):(layout==='duo'?240:274))*(config.posterSize??100)/100)+'px',left:(config.x??0)+'px',top:(config.y??0)+'px'}
  const header=<div className="cj-kicker">{STAT_TITLES[kind]}</div>
  const footer=<footer className="cj-footer" style={{justifyContent:'flex-end'}}><span>{edition}</span></footer>
  if(kind==='photoPosters'){
    const portraits=[...cinemaMemories.slice(0,2),cinemaMemoriesExtra[0]]
    const landscape=cinemaMemoriesExtra[1]
    const perforations=()=> <div aria-hidden="true" style={{display:'flex',justifyContent:'space-between',padding:'0 4px'}}>{Array.from({length:15},(_,i)=><span key={i} style={{display:'block',width:10,height:9,background:'#535d64'}}/>)}</div>
    return <article id={exportId} className="cj-slide cj-photo-posters" style={{display:'flex',flexDirection:'column',justifyContent:'flex-start',padding:'88px 38px 80px',gap:20,background:'#14181c'}}>
      <StoryBrand art={art}/>
      <span style={{position:'absolute',top:34,right:38,zIndex:20,fontSize:15,lineHeight:1,fontWeight:500,color:'#bfc2c2'}}>{edition}</span><div style={{flexShrink:0}}><h1 style={{fontSize:59,lineHeight:.92,letterSpacing:'-.055em'}}>j’ai passé mon<br/>année au cinéma</h1></div>
      <div style={{width:464,height:348,alignSelf:'center',borderRadius:10,overflow:'hidden',flexShrink:0,background:'#0a0c0e'}}><img src={landscape.src} alt={landscape.alt} style={{display:'block',width:464,height:348}}/></div>
      <div style={{width:464,maxWidth:'100%',alignSelf:'center',background:'#080a0c',padding:'9px 10px',display:'flex',flexDirection:'column',gap:8,flexShrink:0,borderRadius:6,overflow:'hidden'}}>
        {perforations()}
        <div style={{display:'flex',justifyContent:'center',gap:7}}>{portraits.map((item,i)=><img key={i} src={item.src} alt={item.alt} style={{display:'block',width:142,height:142*4/3,borderRadius:4,flexShrink:0}}/>)}</div>
        {perforations()}
      </div>
      {caption&&<p style={{fontSize:17,textAlign:'center',lineHeight:1.15}}>{caption}</p>}
    </article>
  }
  const editorial=['profile','cinemaIntro','awards','award','pathe'].includes(kind)
  if(editorial){
    const awardFilm=all.find(f=>f.id===config.awardFilmId)
    const panel={borderRadius:18,overflow:'hidden',width:'100%'}
    const note={fontFamily:'inherit',fontSize:24,lineHeight:1.25,whiteSpace:'pre-line',fontWeight:500,letterSpacing:'-.015em'}
    const title={fontSize:76,lineHeight:.9,letterSpacing:'-.055em'}
    const money=String(config.subscription??'').trim(),tickets=String(config.ticketTotal??'').trim()
    const parse=v=>Number(v.replace(',','.'))
    const valid=money!==''&&tickets!==''&&Number.isFinite(parse(money))&&Number.isFinite(parse(tickets))&&parse(money)>=0&&parse(tickets)>=0
    const saved=valid?parse(tickets)-parse(money):null
    const euro=n=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(n)
    return <article id={exportId} className={'cj-slide cj-editorial-special cj-'+kind} style={{display:'flex',flexDirection:'column',justifyContent:'center',gap:32,background:'#14181c',fontFamily:'League Spartan, Arial, sans-serif',color:'#f5f4f0'}}>
      {kind!=='profile'&&<StoryBrand art={art}/>}
      {kind==='profile'?<>
        <h1 style={{...title,fontSize:72,marginBottom:0}}>hello !</h1>
        <p style={{...note,alignSelf:'flex-end',maxWidth:350}}>{config.introText??'comme le dit ma bio, j’avais besoin de vivre un peu pour avoir des histoires à raconter'}</p>
        <img src={art[photo]??babakoulProfileCapture} alt="Capture originale du profil Instagram babakoul.png" style={{...panel,display:'block',height:'auto',aspectRatio:'1290 / 584',objectFit:'contain',background:'#fff'}}/>
        <p style={{...note,maxWidth:350}}>{config.caption??'et comme je veux les raconter joliment, ça prend du temps (je fais que procrastiner omg)'}</p>
      </>:kind==='cinemaIntro'?<>
        <p style={{...note,maxWidth:380}}>{config.introText??'parmi les choses que j’ai apprécié faire cette année : regarder des films au cinéma (ou non) !!'}</p>
        {art[photo]?<img src={art[photo]} alt="Mon journal Letterboxd" style={{...panel,maxHeight:500,objectFit:'contain'}}/>:<div style={{...panel,background:'#1d252c',padding:16,display:'grid',gap:14}}><span style={{fontSize:16,color:'#a6afb6'}}>mon journal Letterboxd</span><Reel films={recent} art={art} limit={4}/></div>}
        <p style={{...note,textAlign:'right'}}>{config.caption??'donc je voulais vous faire un p’tit récap ;)'}</p>
      </>:kind==='awards'?<>
        <span style={{position:'absolute',top:34,right:38,zIndex:20,fontSize:15,lineHeight:1,fontWeight:500,color:'#bfc2c2'}}>{edition}</span><div><h1 style={title}>the baba<br/>awards</h1><p style={{fontSize:25,marginTop:12}}>mon année au cinéma</p></div>
        <div style={{...panel,height:400,background:'#1c2024',display:'flex',alignItems:'center',justifyContent:'center'}}>
          <svg width="250" height="340" viewBox="0 0 250 340" aria-hidden="true"><defs><linearGradient id={exportId+'-gold'} x1="0" x2="1" y1="0" y2="0"><stop stopColor="#95621c"/><stop offset=".38" stopColor="#ffe5a0"/><stop offset=".72" stopColor="#cf983b"/><stop offset="1" stopColor="#986622"/></linearGradient></defs><g fill={'url(#'+exportId+'-gold)'}><path d="M66 35h118v46c0 52-22 81-49 90v68h38v17H77v-17h38v-68c-27-9-49-38-49-90z"/><path d="M66 51H35v33c0 39 22 59 51 59v-16c-20-4-34-18-34-43V67h14zm118 0h31v33c0 39-22 59-51 59v-16c20-4 34-18 34-43V67h-14z"/><rect x="57" y="256" width="136" height="22" rx="8"/><rect x="43" y="280" width="164" height="28" rx="8"/></g><path fill="#fff0c1" d="m125 72 8 19 21 2-16 14 5 21-18-11-18 11 5-21-16-14 21-2z"/></svg>
        </div>
        <p style={{...note,textAlign:'center'}}>{config.caption??'jury : moi  ·  critères : mes émotions'}</p>{footer}
      </>:kind==='award'?<>
        <p style={{fontSize:20,color:'#c7b17e'}}>the baba awards · {edition}</p><h1 style={{...title,fontSize:58}}>{config.awardTitle??'mon film préféré'}</h1>
        {art[photo]?<img src={art[photo]} alt="Mon souvenir" style={{...panel,maxHeight:460,objectFit:'cover'}}/>:awardFilm&&art[awardFilm.metadata?.poster_url]?<img src={art[awardFilm.metadata.poster_url]} alt={titleOf(awardFilm)} style={{...panel,alignSelf:'center',width:248,height:372,objectFit:'cover'}}/>:<div style={{...panel,padding:40,textAlign:'center',background:'#22282c'}}>Choisir mon film dans Modifier</div>}
        {awardFilm&&<h2 style={{fontSize:38}}>{titleOf(awardFilm)}</h2>}{config.caption&&<p style={note}>{config.caption}</p>}{footer}
      </>:<>
        <p style={{fontSize:20,color:'#bfc2c2'}}>la question de départ</p><h1 style={{...title,fontSize:61}}>mon abonnement cinéma était-il rentable ?</h1>
        {valid?<><div style={{...panel,padding:24,background:'#20272b',display:'grid',gap:15}}><p>abonnement : {euro(parse(money))}</p><p>places sans abonnement : {euro(parse(tickets))}</p></div><strong style={{fontSize:84,color:saved>=0?'#00e054':'#f5f4f0'}}>{euro(Math.abs(saved))}</strong><p>{saved>0?'économisés':saved<0?'de plus dépensés':'à l’équilibre'}</p></>:<p style={note}>renseigner les deux montants dans Modifier pour afficher le résultat.</p>}
        <p style={note}>{config.caption??'j’allais presque oublier la question de départ mdr'}</p>{footer}
      </>}
    </article>
  }
  if(kind==='memory'){
    const poster=art[film?.metadata?.poster_url]
    return <article id={exportId} className={'cj-slide cj-memory cj-'+layout+' cj-'+placement+(review?' cj-with-review':'')}>
      <StoryBrand art={art}/>
      {artPhoto&&layout==='photo'&&<img className="cj-photo" src={artPhoto} alt="Mon souvenir"/>}
      <Reveal className="cj-memory-card"><div className="cj-memory-transform" style={cardStyle}>
        <div className="cj-memory-poster">{shadowArt&&config.shadow!==false&&<img className="cj-poster-shadow" src={shadowArt} alt=""/>}{poster?<img src={poster} alt={titleOf(film)}/>:<p>{titleOf(film)}</p>}{art[avatar]&&<img className="cj-avatar" src={art[avatar]} alt=""/>}</div>
        <h2>{titleOf(film)}</h2>
        {config.showDirector&&details.directors.length>0&&<p className="cj-film-director">un film de {details.directors.join(' et ')}</p>}
        {config.showRating!==false&&details.rating>0&&<div className="cj-stars" aria-label={details.rating+' étoiles sur 5'}>{'★'.repeat(Math.floor(details.rating))}{details.rating%1?'½':''}</div>}
        {review&&<p className="cj-diary-review">{review}</p>}
      </div></Reveal>
      {artPhoto&&layout==='duo'&&<Reveal delay={.15} className="cj-memory-duo"><img src={artPhoto} alt="Mon souvenir"/></Reveal>}
      {caption&&<p className="cj-memory-caption">{caption}</p>}
      {!artPhoto&&dateLabel(film)&&<p className="cj-memory-date">{dateLabel(film)} {edition}</p>}
    </article>
  }
  return <article id={exportId} className={'cj-slide cj-'+kind+(artPhoto?' cj-with-photo':'')} style={{"--cj-reel-width":(config.posterSize??100)+"%"}}>
      <StoryBrand art={art}/>
    {artPhoto&&<img className="cj-stat-photo" src={artPhoto} alt="Mon souvenir"/>}
    {kind==='open'?<>
      <span style={{position:'absolute',top:34,right:38,zIndex:20,fontSize:15,lineHeight:1,fontWeight:500,color:'#bfc2c2'}}>{edition}</span><Reveal className="cj-open-title"><h1>mon année<br/>au cinéma</h1></Reveal>
      <Reveal delay={.15} className="cj-open-number"><div style={{display:'grid',gap:12,width:'100%'}}><strong style={{fontSize:116,lineHeight:1,display:'block'}}>{films.length}</strong><span style={{fontSize:24}}>séances en salle</span><div style={{display:'grid',gridTemplateColumns:'1fr 1.3fr',gap:16,marginTop:30}}><div><strong style={{fontSize:62,display:'block'}}>{allStats?.filmCount??all.length}</strong><p style={{fontSize:18,marginTop:10}}>films vus</p></div><div><strong style={{fontSize:48,display:'block',whiteSpace:'nowrap'}}>{time?.known?(time.estimated?'≈ ':'')+formatHours(time.minutes):'—'}</strong><p style={{fontSize:18,marginTop:10}}>passées en salle</p></div></div></div></Reveal>
      <Reveal delay={.28} className="cj-open-art">{!artPhoto&&<Reel films={recent} art={art} limit={4}/>}</Reveal>
    </>:kind==='time'?<>
      <div style={{position:'absolute',inset:'120px 38px 76px',display:'flex',flexDirection:'column',justifyContent:'center',gap:37}}>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <p style={{fontSize:26,lineHeight:1,fontWeight:500,letterSpacing:'-.025em'}}>concrètement, c’est</p>
          <div style={{display:'flex',alignItems:'baseline',gap:8,whiteSpace:'nowrap'}}>
            {time?.known&&time.estimated&&<span style={{fontSize:45,fontWeight:500,lineHeight:1}}>≈</span>}
            <strong style={{fontSize:time?.minutes>=6000?82:104,fontWeight:750,lineHeight:.86,letterSpacing:'-.065em'}}>{time?.known?formatHours(time.minutes):'—'}</strong>
          </div>
          <p style={{fontSize:46,fontWeight:650,lineHeight:.95,letterSpacing:'-.045em'}}>au cinéma only…</p>
          <p style={{fontSize:27,lineHeight:1.15,fontWeight:500,marginTop:16,letterSpacing:'-.025em'}}>soit une semaine de travail 😤</p>
        </div>
        {!artPhoto&&<div style={{width:270,alignSelf:'center',display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:5,flexShrink:0}}>
          {['Good Vibes Only','Michael','Other Mommy','Infirmary','The Drama','The Odyssey','Obsession','The Devil Wears Prada 2','Spider-Man: Brand New Day',...recent.map(f=>f.title)].filter((title,i,list)=>list.findIndex(t=>t.toLowerCase()===title.toLowerCase())===i).map(title=>films.find(f=>f.title.toLowerCase()===title.toLowerCase())).filter(f=>f&&art[f.metadata?.poster_url]).slice(0,9).map(f=><Poster key={f.id} film={f} art={art}/>)}
        </div>}
      </div>
    </>:kind==='sessions'?<>
      <div style={{position:'absolute',inset:'92px 27px 80px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:60}}>
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:12,flexShrink:0}}>
          <p style={{fontSize:24,lineHeight:1.15,fontWeight:500,letterSpacing:'-.02em'}}>tout ça, en</p>
          <strong style={{fontSize:160,fontWeight:750,lineHeight:1,letterSpacing:'-.075em'}}>{String(films.length).padStart(2,'0')}</strong>
          <p style={{fontSize:48,fontWeight:650,lineHeight:1.08,letterSpacing:'-.035em'}}>séances !</p>
        </div>
        <div style={{width:'100%',display:'flex',justifyContent:'center',gap:9,alignItems:'flex-start',flexShrink:0}}>
          {[
            {value:films.filter(f=>['accompagnée','accompagnee','en date','ensemble'].includes(String(f.company).trim().toLowerCase())).length,label:'accompagnée',photos:[cinemaMemoriesExtra[0],cinemaMemoriesExtra[1]],ratios:[3/4,4/3]},
            {value:films.filter(f=>['seule','seul','solo'].includes(String(f.company).trim().toLowerCase())).length,label:'en solo',photos:[...cinemaSoloMemories,cinemaMemories[3]],ratios:[4/3,3/4,3/4]},
            {value:films.filter(f=>f.premium===true||['oui','true','premium','yes'].includes(String(f.premium).trim().toLowerCase())).length,label:'en premium',photos:cinemaPremiumMemories,ratios:[4/3,4/3]}
          ].map(section=>{const frameHeight=56.5;/* Actual 3:4 and 4:3 photo aspect ratios, not cropped thumbnails. */const stripWidth=section.ratios.reduce((sum,r)=>sum+frameHeight*r,0)+(section.photos.length-1)*3+8;const perforations=()=> <div aria-hidden="true" style={{display:'flex',justifyContent:'space-between',gap:3}}>{Array.from({length:section.photos.length*3},(_,j)=><i key={j} style={{width:7,height:5,background:'#535d64',borderRadius:1}}/>)}</div>;return <div key={section.label} style={{width:stripWidth,flexShrink:0,display:'flex',flexDirection:'column',alignItems:'center',gap:24}}>
            <div style={{width:stripWidth,background:'#080a0c',padding:'6px 4px',borderRadius:4,display:'flex',flexDirection:'column',gap:5}}>
              {perforations()}
              <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:3,height:frameHeight}}>
                {section.photos.map((item,j)=><img key={j} src={item.src} alt={item.alt} style={{display:'block',width:frameHeight*section.ratios[j],height:frameHeight,borderRadius:2,flexShrink:0,maxWidth:'none'}}/>)}
              </div>
              {perforations()}
            </div>
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8}}>
              <strong style={{fontSize:52,lineHeight:1,fontWeight:700,letterSpacing:'-.04em',fontVariantNumeric:'tabular-nums'}}>{String(section.value).padStart(2,'0')}</strong>
              <span style={{fontSize:17,fontWeight:500,lineHeight:1.12,color:'#bfc2c2',whiteSpace:'nowrap'}}>{section.label}</span>
            </div>
          </div>})}
        </div>
      </div>
    </>:kind==='company'?<>
      <Reveal className="cj-company-copy"><h2>le cinéma<br/>se partage</h2><strong style={{fontSize:116,lineHeight:1,display:'block'}}>{accompanied}</strong><p style={{marginTop:16}}>séances accompagnée</p></Reveal>
      <Reveal delay={.2} className="cj-company-solo"><strong style={{fontSize:88,lineHeight:1,display:'block'}}>{alone}</strong><p style={{marginTop:14}}>séances en solo</p></Reveal>
    </>:kind==='genres'?<>
      <Reveal className="cj-list-title"><p>un faible pour</p><h2>{stats.genres[0]?.name??'—'}</h2></Reveal>
      <div className="cj-ranking">{stats.genres.slice(0,5).map((g,i)=><Reveal key={g.id??g.name} delay={.12+i*.09}><div className="cj-rank-row"><span>{i+1}</span><b>{g.name}</b><strong>{g.count}</strong></div></Reveal>)}</div>
    </>:kind==='actor'?<>
      {art[actor?.profile_url]&&<img className="cj-actor-photo" src={art[actor.profile_url]} alt={actor.name}/>}
      <Reveal className="cj-actor-copy">{header}<h2>{actor?.name??'—'}</h2><p>{actor?.count??0} films{stats.analytics?.actors?.leaders?.length>1?' (ex æquo)':''}</p></Reveal>
      <Reveal delay={.2} className="cj-actor-reel"><Reel films={films.filter(f=>actor?.filmIds?.includes(f.metadata?.tmdb_id))} art={art}/></Reveal>
    </>:kind==='month'?<>
      <Reveal className="cj-month-title">{header}<h2>{peaks.map(i=>months[i]).join(' et ')||'—'}</h2><p>{max} séances{peaks.length>1?' par mois':''}</p></Reveal>
      <Reveal delay={.2} className="cj-month-reel"><Reel films={recent.filter(f=>peaks.includes(dateMonth(f)-1))} art={art}/></Reveal>
      <div className="cj-calendar">{counts.map((n,i)=><div key={i} className={peaks.includes(i)?'peak':''}><span>{months[i].slice(0,3)}</span><div className="cj-days">{Array.from({length:Math.max(n,1)},(_,k)=><i key={k} className={n?'seen':''}/>)}</div><b>{n}</b></div>)}</div>
    </>:kind==='love'||kind==='action'?<>
      <Reveal className="cj-mood-title"><h2>{kind==='love'?<>in the mood<br/>for love</>:<>place<br/>à l’action</>}</h2><p>{mood.length} films au cinéma</p></Reveal>
      <Reveal delay={.2} className="cj-mood-art"><Reel films={mood} art={art} limit={3}/></Reveal>
    </>:kind==='best'?<>
      <Reveal className="cj-best-title"><div style={{textAlign:'center',paddingTop:8}}>
        <div className="cj-stars" style={{fontSize:34,letterSpacing:5,lineHeight:1}}>★★★★★</div>
        <h2 style={{fontSize:64,lineHeight:.94,margin:'18px 0 12px'}}>mes coups<br/>de cœur</h2>
        <p style={{fontSize:21,color:'#c4c7c7'}}>{best.length} films notés 5 étoiles</p>
      </div></Reveal>
      <div className="cj-best-grid" style={{display:'flex',flexWrap:'wrap',justifyContent:'center',alignContent:'center',alignItems:'flex-start',gap:'18px 10px',margin:'0 auto'}}>
        {best.slice(0,6).map((f,i)=><div key={f.id} style={{width:'calc((100% - 20px) / 3)',flexShrink:0}}>
          <Reveal delay={.15+i*.08}><div style={{borderRadius:8,background:'#20262b',overflow:'hidden',boxShadow:'0 4px 14px rgba(0,0,0,.26)'}}>
            {art[f.metadata?.poster_url]?<img src={art[f.metadata.poster_url]} alt={titleOf(f)} style={{display:'block',width:'100%',height:'auto',borderRadius:8}}/>:<div style={{aspectRatio:'2 / 3',display:'flex',alignItems:'center',justifyContent:'center',padding:12,textAlign:'center',fontSize:17}}>{titleOf(f)}</div>}
          </div></Reveal>
        </div>)}
      </div>
    </>:kind==='visuals'?<>
      <div aria-label="étoile" style={{position:'absolute',top:108,left:38,right:38,textAlign:'center',fontSize:42,lineHeight:1,fontFamily:'Apple Color Emoji, Noto Color Emoji, Segoe UI Emoji, sans-serif'}}>⭐️</div>
      <div style={{position:'absolute',top:166,left:38,right:38,textAlign:'center'}}><Reveal><h2 style={{fontSize:58,lineHeight:.94}}>les plus beaux<br/>visuellement</h2></Reveal></div>
      <div style={{position:'absolute',top:374,left:38,right:38,bottom:57,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'flex-start'}}>
        <div className="cj-best-grid" style={{display:'flex',flexWrap:'wrap',justifyContent:'center',alignItems:'flex-start',gap:'18px 10px',maxWidth:464,margin:'0 auto'}}>
          {visualPicks.map((f,i)=><div key={f.id} style={{width:'calc((100% - 20px) / 3)',flexShrink:0}}><Reveal delay={.15+i*.08}><div style={{overflow:'hidden',borderRadius:8,background:'#20262b',boxShadow:'0 4px 14px rgba(0,0,0,.26)'}}>{art[f.metadata?.poster_url]?<img src={art[f.metadata.poster_url]} alt={titleOf(f)} style={{display:'block',width:'100%',height:'auto',borderRadius:8}}/>:<div style={{aspectRatio:'2 / 3',display:'flex',alignItems:'center',justifyContent:'center',padding:12,textAlign:'center',fontSize:19}}>{titleOf(f)}</div>}</div><div style={{fontSize:17,fontWeight:500,lineHeight:1.04,marginTop:8,textAlign:'center',color:'#f5f4f0'}}>{titleOf(f).includes('Hunger Games')?<><span>The Hunger Games</span><span style={{display:'block',fontSize:12,color:'#c4c7c7',marginTop:3}}>Sunrise on the Reaping</span></>:titleOf(f)}</div></Reveal></div>)}
        </div>
      </div>
    </>:kind==='all'?<>
      <Reveal className="cj-all-title">{header}<strong style={{fontSize:122,lineHeight:1,margin:'14px 0 12px'}}>{allStats?.filmCount??all.length}</strong><h2>films cette année.</h2></Reveal>
      <Reveal delay={.18} className="cj-all-split"><div><strong>{films.length}</strong><p>au cinéma</p></div><div><strong>{all.filter(f=>f.viewing_mode!=='Cinéma'&&f.viewing_mode!=='Non renseigné').length}</strong><p>hors cinéma</p></div></Reveal>
      <Reveal delay={.25} className="cj-all-art"><Reel films={all.filter(f=>f.viewing_mode!=='Cinéma')} art={art} limit={3}/></Reveal>
    </>:<Reveal className="cj-end-copy"><h2>that’s<br/>a wrap</h2><p>à bientôt au cinéma</p></Reveal>}
    {caption&&<p className="cj-custom-caption">{caption}</p>}{!['time','sessions'].includes(kind)&&footer}
  </article>
}
export function CinemaJournal({stats,allStats=stats,edition,singleFilm=false}){
  const [singleId,setSingleId]=useState('')
  const exportId=singleFilm?'cj-export-single':'cj-export'
  const [posterChoices,setPosterChoices]=useState({}),[posterTarget,setPosterTarget]=useState('')
  const withPoster=f=>posterChoices[f.id]?{...f,metadata:{...f.metadata,poster_url:posterChoices[f.id]}}:f
  const all=useMemo(()=>allStats.films.map(withPoster),[allStats.films,posterChoices])
  const films=useMemo(()=>all.filter(f=>f.viewing_mode==='Cinéma'),[all])
  const [sequence,setSequence]=useState(()=>initialSequence(films))
  const [index,setIndex]=useState(0),[custom,setCustom]=useState({}),[add,setAdd]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[scale,setScale]=useState(.6)
  const holder=useRef(null),photoURLs=useRef(new Set()),touch=useRef(null),drag=useRef(null)
  const [panel,setPanel]=useState(null),[immersive,setImmersive]=useState(false),[replay,setReplay]=useState(0)
  const selectedSingle=all.find(f=>f.id===singleId)??all[0]
  const slide=singleFilm?{id:'single-'+selectedSingle?.id,kind:'memory',filmId:selectedSingle?.id}:sequence[Math.min(index,sequence.length-1)]??makeStat('open'),film=all.find(f=>f.id===slide.filmId)
  const details=storyDetails(film)
  const config=custom[slide.id]??{},photo=config.photo,placement=config.placement??'center',layout=config.layout??'photo'
  const actor=stats.analytics?.actors?.ranking?.[0]
  const target=slide.kind==='memory'?film:slide.kind==='award'?all.find(f=>f.id===config.awardFilmId):(all.find(f=>f.id===posterTarget)??all[0])
  const original=allStats.films.find(f=>f.id===target?.id)
  const choices=[...new Set([original?.metadata?.poster_url,...(posterVariants[original?.metadata?.tmdb_id]??[]),posterChoices[target?.id]].filter(Boolean))]
  const urls=useMemo(()=>[...all.map(f=>f.metadata?.poster_url),actor?.profile_url,avatar,photo,...(panel==='edit'?choices:[])],[all,actor?.profile_url,photo,panel,choices.join('|')])
  const art=useArt(urls)
  const photoArt=usePhotoTreatment(art[photo],config.blur??0,config.photoZoom??100,config.photoX??50,config.photoY??50,layout==='duo'&&slide.kind==='memory')
  const shadowArt=useShadowArt(config.shadowStrength??45)
  const setPoster=url=>{if(target)setPosterChoices(old=>({...old,[target.id]:url}))}
  const uploadPoster=e=>{const f=e.target.files?.[0];if(f&&f.type.startsWith('image/')){const u=URL.createObjectURL(f);photoURLs.current.add(u);setPoster(u)}e.target.value=''}
  useEffect(()=>{const el=holder.current;if(!el)return;const resize=()=>{if(el.clientWidth>0)setScale(Math.min(1,el.clientWidth/540))};const ro=new ResizeObserver(resize);ro.observe(el);resize();return()=>ro.disconnect()},[])
  useEffect(()=>()=>{for(const u of photoURLs.current)URL.revokeObjectURL(u)},[])
  const update=patch=>setCustom(old=>({...old,[slide.id]:{...old[slide.id],...patch}}))
  const move=step=>{const next=index+step;if(next<0||next>=sequence.length)return;setSequence(old=>{const a=[...old];[a[index],a[next]]=[a[next],a[index]];return a});setIndex(next)}
  const remove=()=>{if(sequence.length<=1)return;setSequence(old=>old.filter((_,i)=>i!==index));setIndex(Math.max(0,index-1))}
  const addSlide=()=>{if(!add)return;const f=all.find(x=>x.id===add),next=f?{id:'memory-'+f.id+'-'+Date.now(),kind:'memory',filmId:f.id}:{id:'stat-'+add+'-'+Date.now(),kind:add};setSequence(old=>[...old.slice(0,index+1),next,...old.slice(index+1)]);setIndex(index+1);setAdd('')}
  const upload=e=>{const f=e.target.files?.[0];if(f&&f.type.startsWith('image/')){const u=URL.createObjectURL(f);photoURLs.current.add(u);update({photo:u})}e.target.value=''}
  const exportPNG=async(share=false)=>{
    if(photo&&(!art[photo]||(!['profile','cinemaIntro','awards','award','pathe'].includes(slide.kind)&&!photoArt))){setError('La photo est encore en cours de préparation.');return}
    if(slide.kind==='memory'&&film?.metadata?.poster_url&&!art[film.metadata.poster_url]){setError('L’affiche est encore en cours de chargement.');return}
    setBusy(true);setError('')
    try{
      const node=document.getElementById(exportId);if(!node)throw Error('Story indisponible')
      await document.fonts.ready
      const canvas=await html2canvas(node,{scale:2,width:540,height:960,backgroundColor:'#14181c',useCORS:true,logging:false,onclone:doc=>{
        const target=doc.getElementById(exportId)
        const parent=target.closest('.cj-scaled'),holder=target.closest('.cj-holder');if(parent)parent.style.transform='none';if(holder){holder.style.width='540px';holder.style.height='960px';holder.style.overflow='visible'}
        target.style.transform='none';target.style.position='relative';target.style.left='0';target.style.top='0'
        target.querySelectorAll('[data-cj-reveal]').forEach(n=>{n.style.opacity='1';n.style.transform='none'})
      }})
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG indisponible')),'image/png'))
      const name=singleFilm?'film-'+String(film?.title??'souvenir').replace(/[^\p{L}\p{N}-]+/gu,'-')+'.png':'journal-'+edition+'-'+String(index+1).padStart(2,'0')+'.png';const file=new File([blob],name,{type:'image/png'});if(share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
    }catch{setError('L’export a échoué. Réessaie ou utilise le mode classique.')}finally{setBusy(false)}
  }
  const label=s=>s.kind==='memory'?titleOf(all.find(f=>f.id===s.filmId)):STAT_TITLES[s.kind]
  const go=step=>{if(!singleFilm)setIndex(i=>Math.max(0,Math.min(sequence.length-1,i+step)))}
  const togglePanel=which=>setPanel(p=>p===which?null:which)
  const Icon=({name})=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{name==='download'?<><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 16v4h16v-4"/></>:name==='share'?<><path d="M12 16V3m-4 4 4-4 4 4"/><path d="M7 10H4v11h16V10h-3"/></>:name==='edit'?<><path d="m15 4 5 5M4 20l5-1L21 7l-4-4L5 15z"/></>:name==='list'?<><rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="3" y="15" width="7" height="7" rx="1"/><rect x="14" y="15" width="7" height="7" rx="1"/></>:name==='replay'?<><path d="M3 11a9 9 0 1 1 2.6 7M3 4v7h7"/></>:<><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></>}</svg>
  return <div className={'cj-studio cj-studio-v2'+(singleFilm?' cj-single-mode':'')+(immersive?' cj-immersive':'')}>
    {singleFilm?<label className="cj-single-film">Mon film<select value={selectedSingle?.id??''} onChange={e=>setSingleId(e.target.value)}>{all.map(f=><option key={f.id} value={f.id}>{titleOf(f)}</option>)}</select></label>:<div className="cj-progress" aria-label="Progression du journal">{sequence.map((s,i)=><button key={s.id} type="button" className={i===index?'active':i<index?'seen':''} onClick={()=>setIndex(i)} aria-label={(i+1)+'. '+label(s)} aria-current={i===index?'step':undefined}/>)}</div>}
    <div className="cj-navigator"><span className="cj-position">{singleFilm?'':<>{String(index+1).padStart(2,'0')}<em> / {String(sequence.length).padStart(2,'0')}</em></>}</span><span className="cj-chapter-label">{label(slide)}</span><button type="button" onClick={()=>setImmersive(v=>!v)} aria-label={immersive?'Quitter l’aperçu immersif':'Aperçu immersif'} aria-pressed={immersive}><Icon name="expand"/></button></div>
    <div ref={holder} className={"cj-holder"+(panel==='edit'&&slide.kind==='memory'?' cj-positioning':'')} style={{height:960*scale}} tabIndex={0} aria-label="Aperçu de la story" onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}}} onPointerDown={e=>{if(panel!=='edit'||slide.kind!=='memory'||!e.target.closest('.cj-memory-transform'))return;drag.current={px:e.clientX,py:e.clientY,x:config.x??0,y:config.y??0};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(!drag.current)return;const d=drag.current;update({x:Math.round(Math.max(-200,Math.min(200,d.x+(e.clientX-d.px)/scale))),y:Math.round(Math.max(-180,Math.min(260,d.y+(e.clientY-d.py)/scale)))})}} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onTouchStart={e=>{if(panel==='edit'&&slide.kind==='memory')return;touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchEnd={e=>{if(!touch.current)return;const dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;touch.current=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)go(dx<0?1:-1)}}>
      <div className="cj-scaled" style={{transform:'scale('+scale+')'}}><JournalSlide key={slide.id+'-'+replay} slide={slide} film={film} films={films} all={all} stats={stats} allStats={allStats} edition={edition} photo={photo} art={art} placement={placement} layout={layout} caption={config.caption} config={config} photoArt={photoArt} shadowArt={shadowArt} exportId={exportId}/></div>
      {!singleFilm&&<><button className="cj-hit cj-hit-prev" type="button" onClick={()=>go(-1)} disabled={index===0} aria-label="Story précédente"/><button className="cj-hit cj-hit-next" type="button" onClick={()=>go(1)} disabled={index===sequence.length-1} aria-label="Story suivante"/></>}
    </div>
    <div className="cj-transport"><button hidden={singleFilm} type="button" onClick={()=>go(-1)} disabled={index===0} aria-label="Précédente">‹</button><button type="button" onClick={()=>setReplay(n=>n+1)} aria-label="Rejouer"><Icon name="replay"/></button><button hidden={singleFilm} type="button" onClick={()=>go(1)} disabled={index===sequence.length-1} aria-label="Suivante">›</button></div>
    <div className="cj-toolbar"><button type="button" onClick={()=>togglePanel('edit')} aria-pressed={panel==='edit'}><Icon name="edit"/><span>Modifier</span></button>{!singleFilm&&<button type="button" onClick={()=>togglePanel('order')} aria-pressed={panel==='order'}><Icon name="list"/><span>Mon récit</span></button>}<button className="cj-download" type="button" onClick={()=>exportPNG(false)} disabled={busy}><Icon name="download"/><span>{busy?'Export…':'Enregistrer'}</span></button><button type="button" onClick={()=>exportPNG(true)} disabled={busy}><Icon name="share"/><span>Partager</span></button></div>
    <p className="cj-error" role="status">{error}</p>
    {panel==='edit'&&<section className="cj-edit"><header><b>Personnaliser</b><button type="button" onClick={()=>setPanel(null)}>Fermer</button></header>{slide.kind!=='photoPosters'&&<label>{['profile','cinemaIntro'].includes(slide.kind)?(slide.kind==='profile'?'Remplacer la capture de profil':'Importer ma capture d’écran'):'Ajouter ma photo'}<input type="file" accept="image/*" onChange={upload}/></label>}{photo&&<button type="button" onClick={()=>update({photo:null})}>{slide.kind==='profile'?'Rétablir la capture originale':'Retirer la photo'}</button>}
    {['profile','cinemaIntro'].includes(slide.kind)&&<label>Texte d’introduction<textarea rows={4} maxLength={240} value={config.introText??(slide.kind==='profile'?'comme le dit ma bio, j’avais besoin de vivre un peu pour avoir des histoires à raconter':'parmi les choses que j’ai apprécié faire cette année : regarder des films au cinéma (ou non) !!')} onChange={e=>update({introText:e.target.value})}/></label>}
    {slide.kind==='award'&&<><label>Catégorie du prix<input value={config.awardTitle??'mon film préféré'} maxLength={70} onChange={e=>update({awardTitle:e.target.value})}/></label><label>Film récompensé<select value={config.awardFilmId??''} onChange={e=>update({awardFilmId:e.target.value})}><option value="">Choisir un film…</option>{all.map(f=><option key={f.id} value={f.id}>{titleOf(f)}</option>)}</select></label></>}
    {slide.kind==='pathe'&&<><label>Coût total de mon abonnement (€)<input type="number" min="0" step=".01" value={config.subscription??''} onChange={e=>update({subscription:e.target.value})}/></label><label>Prix des mêmes places sans abonnement (€)<input type="number" min="0" step=".01" value={config.ticketTotal??''} onChange={e=>update({ticketTotal:e.target.value})}/></label></>}
    {slide.kind==='memory'&&<div className="cj-control-group cj-diary-controls"><h3>Mon journal Letterboxd</h3>
      <label className="cj-toggle"><input type="checkbox" checked={config.showRating!==false&&details.rating>0} disabled={!(details.rating>0)} onChange={e=>update({showRating:e.target.checked})}/><span>Ma note{details.rating>0?' ('+details.rating+'/5)':' — non noté'}</span></label>
      <label className="cj-toggle"><input type="checkbox" checked={!!config.showDirector&&details.directors.length>0} disabled={!details.directors.length} onChange={e=>update({showDirector:e.target.checked})}/><span>Réalisation{details.directors.length?' — '+details.directors.join(' et '):' — non renseignée'}</span></label>
      <label className="cj-toggle"><input type="checkbox" checked={!!config.showReview} onChange={e=>update({showReview:e.target.checked})}/><span>Mon commentaire diary</span></label>
      {config.showReview&&<><label>Texte à afficher<textarea rows={5} maxLength={420} value={config.reviewText??reviewExcerpt(details.review)} onChange={e=>update({reviewText:e.target.value})} placeholder="Écris ton commentaire…"/></label>{details.review&&<><button type="button" onClick={()=>update({reviewText:reviewExcerpt(details.review)})}>Reprendre mon commentaire</button>{details.review.length>260&&<details className="cj-full-review"><summary>Commentaire original complet</summary><p>{details.review}</p><small>Choisis un extrait pour que la story reste lisible.</small></details>}</>}</>}
      {details.url&&<a href={details.url} target="_blank" rel="noreferrer">Voir mon entrée Letterboxd ↗</a>}
    </div>}
    {!['profile','cinemaIntro','photoPosters','awards','pathe'].includes(slide.kind)&&<div className="cj-control-group"><h3>Affiches</h3>{slide.kind!=='memory'&&slide.kind!=='award'&&<label>Film<select value={target?.id??''} onChange={e=>setPosterTarget(e.target.value)}>{all.map(f=><option key={f.id} value={f.id}>{titleOf(f)}</option>)}</select></label>}
    <div className="cj-poster-picker">{choices.map((u,i)=><button type="button" key={u} aria-pressed={target?.metadata?.poster_url===u} onClick={()=>setPoster(u)} aria-label={'Choisir l’affiche '+(i+1)}>{art[u]?<img src={art[u]} alt={'Variante '+(i+1)}/>:<span>Affiche {i+1}</span>}</button>)}</div>
    <div className="cj-upload-row"><label>Importer une affiche<input type="file" accept="image/*" onChange={uploadPoster}/></label><button type="button" onClick={()=>setPoster(null)}>Originale</button>{original?.metadata?.tmdb_id&&<a href={'https://www.themoviedb.org/movie/'+original.metadata.tmdb_id+'/images/posters'} target="_blank" rel="noreferrer">Autres affiches ↗</a>}</div>
    <RangeControl label="Taille des affiches" value={config.posterSize??100} min={35} max={slide.kind==='memory'?150:100} unit="%" onChange={v=>update({posterSize:v})}/>
    {slide.kind==='memory'&&<><p className="cj-drag-hint">Glisse l’affiche directement sur l’aperçu ou ajuste sa position ici.</p><RangeControl label="Position horizontale" value={config.x??0} min={-200} max={200} unit=" px" onChange={v=>update({x:v})}/><RangeControl label="Position verticale" value={config.y??0} min={-180} max={260} unit=" px" onChange={v=>update({y:v})}/><label className="cj-toggle"><input type="checkbox" checked={config.shadow!==false} onChange={e=>update({shadow:e.target.checked})}/> Ombre de l’affiche</label>{config.shadow!==false&&<RangeControl label="Intensité de l’ombre" value={config.shadowStrength??45} min={0} max={100} unit="%" onChange={v=>update({shadowStrength:v})}/>}</>}
    <button type="button" onClick={()=>update({posterSize:100,x:0,y:0,shadow:true,shadowStrength:45})}>Réinitialiser la composition</button></div>}
    {photo&&!['profile','cinemaIntro','photoPosters','awards','award','pathe'].includes(slide.kind)&&<div className="cj-control-group"><h3>Photo</h3><RangeControl label="Flou" value={config.blur??0} min={0} max={50} unit=" px" onChange={v=>update({blur:v})}/><RangeControl label="Zoom" value={config.photoZoom??100} min={100} max={250} unit="%" onChange={v=>update({photoZoom:v})}/><RangeControl label="Cadrage horizontal" value={config.photoX??50} min={0} max={100} unit="%" onChange={v=>update({photoX:v})}/><RangeControl label="Cadrage vertical" value={config.photoY??50} min={0} max={100} unit="%" onChange={v=>update({photoY:v})}/><button type="button" onClick={()=>update({blur:0,photoZoom:100,photoX:50,photoY:50})}>Réinitialiser la photo</button></div>}
    {slide.kind==='memory'&&<><label>Composition<select value={layout} onChange={e=>update({layout:e.target.value})}><option value="photo">Photo en fond</option><option value="duo">Affiche et souvenir séparés</option></select></label><label>Position de l’affiche<select value={placement} onChange={e=>update({placement:e.target.value})}><option value="left">Gauche</option><option value="center">Centre</option><option value="right">Droite</option></select></label></>}
    <label>Mon souvenir<input value={config.caption??({profile:'et comme je veux les raconter joliment, ça prend du temps (je fais que procrastiner omg)',cinemaIntro:'donc je voulais vous faire un p’tit récap ;)',awards:'jury : moi  ·  critères : mes émotions',pathe:'j’allais presque oublier la question de départ mdr'}[slide.kind]??'')} maxLength={160} onChange={e=>update({caption:e.target.value})} placeholder="Un mot, un moment…"/></label></section>}
    {panel==='order'&&<section className="cj-edit"><header><b>Le fil de mon année</b><button type="button" onClick={()=>setPanel(null)}>Fermer</button></header><div className="cj-order-actions"><button type="button" onClick={()=>move(-1)} disabled={index===0}>Remonter</button><button type="button" onClick={()=>move(1)} disabled={index===sequence.length-1}>Descendre</button><button type="button" onClick={remove} disabled={sequence.length<=1}>Retirer</button></div><ol className="cj-sequence">{sequence.map((s,i)=><li key={s.id}><button type="button" aria-current={i===index?'step':undefined} onClick={()=>setIndex(i)}><span>{String(i+1).padStart(2,'0')}</span>{label(s)}</button></li>)}</ol><label>Insérer après cette story<select value={add} onChange={e=>setAdd(e.target.value)}><option value="">Choisir…</option><optgroup label="Souvenirs de films">{all.map(f=><option key={f.id} value={f.id}>{titleOf(f)}</option>)}</optgroup><optgroup label="Transitions">{Object.entries(STAT_TITLES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</optgroup></select></label><button type="button" onClick={addSlide} disabled={!add}>Ajouter</button></section>}
    <p className="cj-privacy">La capture de profil initiale est intégrée au site. Les nouvelles photos et modifications restent dans cette session.</p>
  </div>
}
