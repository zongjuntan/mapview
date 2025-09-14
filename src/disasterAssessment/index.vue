<template>
  <div class="disasterAssessment">
    <div class="nav">
      <div class="date">
        <span>{{date}}</span>
        <span>{{time}}</span>
        <span>{{["周一","周二","周三","周四","周五","周六","周天"][new Date().getDay() - 1]}}</span>
      </div>
      <div class="title">配网勘灾一张图</div>
      <div class="userInfo">
        <div class="main_line"></div>
        <span>黄某某</span>
        <img
          :src="require('@/assets/home/photoUser.png')"
        />
      </div>
    </div>
    <div class="container">
      <div class="leftCard">
        <el-row class="selectTime">
          <el-date-picker
            v-model="formData.timer"
            clearable
            ref="datePicker"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="yyyy-MM-dd"
            value-format="yyyy-MM-dd"
            type="daterange"
            style="width: 255px;"
            @change="search"
          >
          </el-date-picker>
        </el-row>
        <el-row>
          <el-input type="text" v-model="formData.taskName" @input="search" placeholder="请输入筛选内容" clearable></el-input>
        </el-row>
        <el-row :gutter="10" class="radio">
          <el-col :span="6">
            <el-radio :label="1" @change="search" v-model="formData.status">
              <span>全部</span>
              <div style="text-align: right;">3项</div>
            </el-radio>
          </el-col>
          <el-col :span="8">
            <el-radio :label="7" @change="search" v-model="formData.status">
              <span>执行成功</span>
              <div style="text-align: right;">3项</div>
            </el-radio>
          </el-col>
          <el-col :span="8">
            <el-radio :label="3" @change="search" v-model="formData.status">
              <span>照片已归档</span>
              <div style="text-align: right;">3项</div>
            </el-radio>
          </el-col>
        </el-row>
        <ul class="itemBox">
          <li class="item" v-for="item in leftListData" :key="item.id">
            <div class="checkedItem">
              <el-checkbox v-model="checked"></el-checkbox>
            </div>
            <div class="card">
              <p class="tip">{{ item.taskName }}</p>
              <div class="content">
                <div class="leftContent">
                  <div class="top">
                    <div @click="showdefectiveImage(item)">
                      <span>缺陷数：</span>
                      <span>{{ item.irlCount }}</span>
                    </div>
                    <div>
                      <span>照片数：</span>
                      <span>{{ item.imageCount }}/{{ item.totalImageCount }}</span>
                    </div>
                    <div class="tag">
                      <span class="success" v-if="item.status == 7">执行成功</span>
                      <span class="field" v-else-if="item.status == 8">已归档</span>
                      <span class="fail" v-else-if="item.status == 10">执行失败</span>
                    </div>
                  </div>
                  <div class="bottom">
                    <span>创建时间：</span>
                    <span>{{ item.createTime }}</span>
                  </div>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>
      <div class="viewBox">
        <div class="content-wraps">
          <el-tooltip content="图层" placement="top">
            <div class="coverage">
              <img src="@/assets/images/layer.png" alt="" @click="showLayerCard">
            </div>
          </el-tooltip>
          <layerCard ref="layerCardRef" v-show="layerCardVisible" :checkedKey="defaultCheckKey"  @check="handleLayerCheckChange" />
          <div class="tipBar">
            <div class="item">
              <span>照片总数</span>
              <span>{{ disasterCount.totalImageNum }}</span>
              <span class="separator">|</span>
            </div>
            <div class="item">
              <span>缺陷总数</span>
              <span>{{ disasterCount.totalIrlNum }}</span>
              <span class="separator">|</span>
            </div>
            <div class="item" v-for="item in disasterCount.defectTypeCountList" :key="item.key">
              <span>{{ item.key }}</span>
              <span>{{ item.value }}</span>
              <span class="separator">|</span>
            </div>
            <!-- <div class="item">
              <span>杆塔倾斜</span>
              <span>6</span>
              <span class="separator">|</span>
            </div>
            <div class="item">
              <span>绝缘子破损</span>
              <span>10</span>
              <span class="separator">|</span>
            </div>
            <div class="item">
              <span>导线飘挂物</span>
              <span>120</span>
              <span class="separator">|</span>
            </div> -->
            <div class="item" v-for="(item, index) in disasterCount.defectLevelCountList" :key="item.key">
              <span>{{ defectLevelCountList[item.key] }}</span>
              <span :class="[item.key == 1 ? 'emergency' : 'important']">{{ item.value }}</span>
              <span class="separator" v-if="disasterCount.defectLevelCountList.length != index + 1">|</span>
            </div>
          </div>
          <div class="updateTime">
            <i class="el-icon-refresh"></i>
            <span>数据更新于：</span>
            <span>2025/09/10 17:30</span>
          </div>
        </div>
        <!-- 缺陷图片 -->
        <defectiveImage v-if="defectiveImageVisible" @goback="goback" :defectData="defectData"></defectiveImage>
        <!-- 2D地图 -->
        <div id="map2d"  class="map2d_box"  v-show="mapHomeShow == 'normal' || mapHomeShow == 'satellite'"></div>
      </div>
    </div>
    <pictureDialog></pictureDialog>
    <task-image-dialog
      ref="task-image-dialog"
      v-if="imageVisible"
      :task="taskToShowImage"
      @closed="imageVisible = false"
    />
  </div>
</template>

<script>
// import { getMapToken } from '@/api/overview'
import layerCard from "./components/layerCard.vue";
import defectiveImage from "./components/defectiveImage.vue";
import pictureDialog from "./components/pictureDialog.vue";
import TaskImageDialog from "./components/task-image-dialog";
import CircleMenuJs from './components/circleMenu/index.js'
import moment from "moment";
import DisasterAPI from "@/api/disasterAssessment/index.js";
let layerManager = null;
export default {
  name: "disasterAssessment",
  components: {
    layerCard,
    defectiveImage,
    pictureDialog,
    TaskImageDialog,
  },
  data() {
    return {
      checked: false,
      layerCardVisible:false,
      imageVisible: false,
      defectiveImageVisible: false,
      date: moment(new Date()).format("yyyy/MM/DD"),
      time: moment(new Date()).format("HH:mm:ss"),
      timer: null,
      taskToShowImage: {},
      defaultCheckKey: [],
      leftListData: [],
      mapHomeShow: 'normal',
      disasterCount:  {
        "totalImageNum": 16,   	// 照片总数
        "totalIrlNum": 2,      	// 缺陷总数
        "defectTypeCountList": [
            {
                "key": "挠度过大",   //缺陷类型名称
                "value": "1"	   //缺陷类型数量
            },
            {
                "key": "施工工艺",
                "value": "1"
            }
        ],
        "defectLevelCountList": [
            {
                "key": "3",      //缺陷等级  1：紧急；2：重大；3：一般；4：其他
                "value": "2"	 //缺陷等级数量
            }
        ]
      },
      defectLevelCountList: {
         1: "紧急",
         2: "重大",
         3: "一般",
         4: "其他"
      },
      formData: {
        timer: null,
        taskName: '',
        status: 1,
      },
      defectData: {},
      mapDataList: [],
    }
  },
  beforeDestroy() {
     if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    window.removeEventListener('resize', this.resize, true)
  },
  mounted() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.timer = setInterval(() => {
      this.date = moment(new Date()).format("yyyy/MM/DD");
      this.time = moment(new Date()).format("HH:mm:ss");
    }, 1000);
    // this.load2dMap()
    window.addEventListener('resize', this.resize, true)
    this.init()
  },
  methods: {
    async getTaskDefectList(taskIds = []) {
      const {data: response} = await DisasterAPI.getTaskDefectList({ taskIds })
      this.mapDataList = response.data
    },
    async getTaskDisasterCount(taskIds = []) {
      const {data: response} = await DisasterAPI.getTaskDisasterCount(taskIds)
      this.disasterCount = response.data
    },
    search() {
      this.init()
    },
    async init() {
      const {data: response} = await DisasterAPI.getTaskDisasterList({	    
        "status": this.formData.status == 1 ? '' : this.formData.status,//7=执行成功, 8=已归档
        "taskName": this.formData.taskName, //任务名称
        // "startTimeStr": this.formData.timer ? this.formData.timer[0] : '',//开始时间
        // "endTimeStr": this.formData.timer ? this.formData.timer[1] : '',//结束时间
        "startTimeStr":"2025-04-17", 	//开始时间
        "endTimeStr":"2025-04-22"		//结束时间
      })
      this.leftListData = response.data
      this.getTaskDisasterCount(response.data.map(item => item.id))
      this.getTaskDefectList(response.data.map(item => item.id))
    },
    goback() {
      this.defectiveImageVisible = false
    },
    showdefectiveImage(item) {
      this.defectData = item
      this.defectiveImageVisible = true
    },
    handleLayerCheckChange() {

    },
    showLayerCard(){
      this.layerCardVisible = !this.layerCardVisible;
    },
    resize() {
      // window.map.resize()
      console.log(12)
    },
    async load2dMap(){
      this.accessToken = await getMapToken();
      WebGIS.accessToken =this.accessToken;
      window.map = new WebGIS.Map({
        container: "map2d",
        style: "webgis://styles/normal",
        psrVisible: true,
        zoom: 6, // 地图默认缩放等级
        center: [107.56677825595347, 24.143236145711185] //网级显示地图南方五省
      });
      map.on("load", () => {
        //只显示输电电网数据
        let dfilter = new WebGIS.Display.Filter(window.map);
        dfilter.filterByClassID(
          ["110", "200", "210", "211", "220", "230", "232", "235"],
          true
        );
        layerManager = new WebGIS.Display.LayerManager(window.map);
        // if (process.env.NODE_ENV === "production") {
        //   layerManager.switchBaseMap("minemap://solu/satellite");
        // }
        //默认选中无人机
        this.defaultCheckKey=['station'];

        let circleEl = CircleMenuJs.create({
          menu: [],
          showText: true,
          show: true,
          props:{
            icon: 'icon',
            fullLabel: 'fullLabel',
            label: 'label',
            tooltip: 'label'
          }
        })
        var data = {
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "properties": {
                        "id": "test1",
                        "divcontent": circleEl,
                        "divSize": [100, 100],
                        "style": "div-marker"
                    },
                    "geometry": {
                        "type": "Point",
                        "coordinates": [113.33427429199219, 23.200329690973106]
                    }
                }
            ]
        };
        // 创建marker实例
        var markerGroup = new WebGIS.Graphics.MarkerGroup(map);
        // 设置数据
        var markers = markerGroup.setData(data)

        // circleEl.addEventListener('click-circleMenu-item', (e) => {
        //   this.$bus.emit('disaster:beidou:ongoing:clickCircleMenuItem', e.detail)
        // })

        // let circleMenuPopup = new WebGIS.Graphics.Popup({
        //   className: 'disaster-circle-menu-popup',
        //   closeButton: false,
        //   closeOnClick: false,
        //   closeOnMove: false
        // })
        //   .setLngLat([113.44712249755656, 23.2547947952027])
        //   .setDOMContent(circleEl)
        //   .addTo(map)
        //   let circleMenuPopup2 = new WebGIS.Graphics.Popup({
        //   className: 'disaster-circle-menu-popup2',
        //   closeButton: false,
        //   closeOnClick: false,
        //   closeOnMove: false
        // })
        //   .setLngLat([102.0076962247079, 25.8854106945998])
        //   .setDOMContent(circleEl)
        //   .addTo(map)

      })
      // map.on('click',(e)=>{
      //   console.log(e,'鼠标点击')
      //   this.clickMapFunction(e)
      // })
      map.on("zoom",(e)=>{ 
        this.mapZoom(e)
      })
      map.on('mouseup', (e) => {
        console.log(e,'鼠标拖动获取中心点')
        // this.clickMapFunction()
      })
    },
    mapZoom() {},
  },
}
</script>

<style lang="scss" scoped>
  .disasterAssessment {
    height: 100%;
    width: 100%;
    background: #041124;
    display: flex;
    flex-direction: column;
    color: white;
    .nav {
      height: 71px;
      width: 100%;
      background: url("@/assets/images/nav.png") no-repeat;
      background-size: 100% 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: white;
      padding: 0 20px 10px 20px;
      position: relative;
      .date {
        color: #a4cae7;
        span {
          &:nth-child(2) {
            padding: 0 10px;
          }
        }
      }
      .title {
        position: absolute;
        left: 50%;
        top: 40%;
        transform: translate(-50%, -50%);
        font-size: 22px;
        font-weight: bold;
      }
      .userInfo {
        color: #a4cae7;
        display: flex;
        justify-content: center;
        align-items: center;
        .main_line {
          margin: 0 0.6rem;
          height: 1rem;
          width: 2px;
          background-color: #91addb;
        }
        span {
          margin-right: 0.5rem;
          font-size: 0.86rem;
        }
        img {
          max-width: 100%;
          height: auto;
        }
      }
    }
    .container {
      min-width: 100%;
      flex: 1;
      display: flex;
      flex-direction: row;
      padding: 10px;
      overflow: hidden;
      .leftCard {
        width: 266px;
        min-width: 266px;
        height: 100%;
        overflow: hidden;
        border: 1px solid #173b66;
        border-radius: 6px;
        padding: 5px;
        display: flex;
        flex-direction: column;
        .selectTime {
          padding-bottom: 4px;
        }
        .radio {
          padding: 10px;
        }
        ::v-deep {
          .el-input__inner {
            background: #0e2f5f;
            border: none;
            color: white;
            .el-range-separator {
              color: #afb6c1;
              line-height: 27px;
            }
            .el-range-input {
              background: #0e2f5f;
              color: white;
            }
          }
          .el-radio__label {
            padding-left: 4px;
            color: #637899;
          }
          .el-radio__input.is-checked+.el-radio__label {
              color: #409EFF;
          }
        }
        .itemBox {
          flex: 1;
          overflow: auto;
          &::-webkit-scrollbar-track {
            background-color: #041124;
          }
          &::-webkit-scrollbar-thumb {
            background-color: #223045;
          }
          .item {
            display: flex;
            background: #0d1e3e;
            padding: 4px;
            border-radius: 4px;
            margin-bottom: 5px;
            &:hover {
              opacity: 0.9;
            }
            .checkedItem {
              padding-right: 5px;
            }
            .card {
              .content {
                display: flex;
                justify-content: space-between;
                .leftContent {
                  flex: 1;
                  font-size: 12px;
                  .top {
                    display: flex;
                    justify-content: space-between;
                    padding: 5px 0;
                    div {
                      span {
                        color: #a2b8cd;
                      }
                      span:nth-child(2) {
                        color: #608dd2;
                      }
                      &:hover {
                        cursor: pointer;
                        user-select: none;
                        span {
                          color:#23c4d3;
                        }
                      }
                    }
                    .tag {
                      padding: 0 10px;
                      font-size: 12px;
                      .success {
                        border: 1px solid #58bc58;
                        color: #58bc58;
                        padding: 2px 4px;
                        background: rgba(88, 188, 88, 0.2);
                      }
                      .field {
                        border: 1px solid #58bc58;
                        color: #58bc58;
                        padding: 2px 4px;
                        background: rgba(88, 188, 88, 0.2);
                      }
                      .fail {
                        border: 1px solid #F44336;
                        color: #F44336;
                        padding: 2px 4px;
                        background: rgba(244, 67, 54, 0.2);
                      }
                    }
                  }
                  .bottom {
                    color: #a2b8cd;
                  }
                }
              }
            }
          }
        }
      }
      .viewBox {
        flex: 1;
        margin-left: 10px;
        border: 1px solid #173b66;
        border-radius: 6px;
        padding: 6px;
        position: relative;
        .content-wraps {
          position: absolute;
          top: 10px;
          left: 0;
          z-index: 100;
          width: 100%;
          padding: 0px 10px;
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          .coverage  {
            width: 32px;
            height: 29px;
            background: #1b3459;
            border-radius: 4px;
            opacity: 0.8;
            display: flex;
            justify-content: center;
            align-items: center;
            cursor: pointer;
            user-select: none;
            &:active {
              opacity: 0.6;
            }
          }
          .tipBar {
            display: flex;
            flex-direction: row;
            background: #1b3459;
            border-radius: 4px;
            opacity: 0.8;
            justify-content: center;
            align-items: center;
            .item {
              display: flex;
              span {
                &:first-child {
                  padding-left: 10px;
                }
                &:nth-child(2) {
                  font-weight: bold;
                  color: #86CBFA;
                  padding: 0 10px;
                }
              }
              .emergency {
                color: #ff5555 !important;
              }
              .important {
                color: #f99b50 !important;
              }
              .separator {
                font-size: 12px;
                color: #409EFF;
                font-weight: bold;
                line-height: 22px;
              }
            }
          }
          .updateTime {
            color: #538DB7;
            i {
              font-size: 16px;
              font-weight: bold;
            }
          }
        }
        #map2d {
          border-radius: 6px;
          overflow: hidden;
          height: 100%;
          width: 100%;
        }
      }
    }
  }
</style>