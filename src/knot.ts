import { CatmullRomCurve3, Vector3 } from 'three'

const ease=(t:number)=>{const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u)}
const pi=Math.PI
export const cordRadius=.051
export const matY=.945

// A reef knot has two opposite turns. Both cords traverse each turn
// from opposite sides. At the same x their heights must be opposite:
// the left quarter of one turn lies over the right quarter of the other.
export function knotPath(time:number, red:boolean) {
  const side=red?-1:1
  const pull=ease((time-1.66)/.34)
  const width=.356-.153*pull
  const radius=.095-.033*pull
  const spread=.263-.124*pull
  const mid=matY+.062+radius
  const points:Vector3[]=[]
  const pt=(x:number,y:number,z:number)=>points.push(new Vector3(side*x,y,z))
  const rest=matY+.054
  const zIn=spread+side*radius
  const zOut=-zIn
  // The fixed ends slide through the two edge guides as slack is taken up.
  pt(1.02,rest,.29)
  pt(.84,rest,.29)
  pt(.62,rest,.27+(zIn-.27)*.54)
  pt(width+.095,mid+side*.093,zIn)
  for(let pass=0;pass<2;pass++){
    const direction=pass===0?1:-1
    for(let j=0;j<=40;j++){
      const u=j/40, angle=2*pi*u
      pt(direction*width*(1-2*u),mid+direction*radius*Math.sin(angle),
        direction*(spread+side*radius*Math.cos(angle)))
    }
    if(pass===0){
      for(let j=1;j<28;j++){
        const angle=pi*j/28
        pt(-width-(.137-.051*pull)*Math.sin(angle),mid+side*.105*Math.sin(angle),zIn*Math.cos(angle))
      }
    }
  }
  pt(width+.093,mid+side*.093,zOut)
  pt(.574,rest+.019,zOut-.019)
  pt(.78,rest,zOut-.046)
  pt(.96,rest,zOut-.055)
  const spline=new CatmullRomCurve3(points)
  spline.arcLengthDivisions=480
  const distance=spline.getLengths()
  const at=(j:number)=>distance[Math.round(j*480/(points.length-1))]
  // Feed each bound tip along its continuous path. The second half is
  // mirrored in time for untying, including the release of tension.
  const start=at(3), halfway=at(58),finish=at(points.length-1)
  const step=time<1?ease(time):ease((time-1)/.71)
  const length=time<1?start+(halfway-start)*step:halfway+(finish-halfway)*step
  return {spline,length,point:(s:number)=>spline.getPointAt(Math.max(0,Math.min(1,s/finish)))}
}
